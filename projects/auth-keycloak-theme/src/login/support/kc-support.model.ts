/** What became of a message: it is on its way, the service has it, or it did not go out. */
export enum EKcSupportDelivery {
    Sending = 'sending',
    Sent = 'sent',
    Failed = 'failed',
}

/** Why the service refused a call, as far as the chat tells the reasons apart. */
export enum EKcSupportRefusal {
    /** The browser has no conversation, or no longer has it. */
    NoConversation = 'no-conversation',
    /** The robot check of the first letter did not pass. */
    CaptchaFailed = 'captcha-failed',
    /** The browser already has a conversation. */
    AlreadyStarted = 'already-started',
    /** Anything else, a lost connection included. */
    Failed = 'failed',
}

export namespace IKcSupport {
    export interface Message {
        readonly id: string;
        readonly fromSupport: boolean;
        readonly text: string;
        /** The time as the service writes it, RFC 3339. */
        readonly createdAt: string;
        readonly delivery: EKcSupportDelivery;
    }

    export interface Conversation {
        readonly email: string;
        readonly emailConfirmed: boolean;
        readonly messages: readonly Message[];
        /** When the person last read the conversation; empty when never. */
        readonly readAt: string;
    }

    /** What the feed brings: new messages and, when it moved, the mark of reading. */
    export interface News {
        readonly messages: readonly Message[];
        readonly readAt: string;
    }

    /** The first letter, with the language of the page and the token of the robot check. */
    export interface Letter {
        readonly name: string;
        readonly email: string;
        readonly message: string;
        readonly locale: string;
        readonly captchaToken: string;
    }
}

type TFields = Readonly<Record<string, unknown>>;

/** The service leaves out an empty value, and a broken answer may be no object at all. */
function fieldsOf(value: unknown): TFields {
    return typeof value === 'object' && value !== null ? (value as TFields) : {};
}

function textOf(value: unknown): string {
    return typeof value === 'string' ? value : '';
}

function messageOf(value: unknown): IKcSupport.Message {
    const fields: TFields = fieldsOf(value);

    return {
        id: textOf(fields['id']),
        fromSupport: fields['fromSupport'] === true,
        text: textOf(fields['text']),
        createdAt: textOf(fields['createdAt']),
        delivery: EKcSupportDelivery.Sent,
    };
}

function messagesOf(value: unknown): IKcSupport.Message[] {
    return Array.isArray(value) ? value.map(messageOf) : [];
}

/** The conversation of an answer. */
export function conversationOf(answer: unknown): IKcSupport.Conversation {
    const fields: TFields = fieldsOf(fieldsOf(answer)['conversation']);

    return {
        email: textOf(fields['email']),
        emailConfirmed: fields['emailConfirmed'] === true,
        messages: messagesOf(fields['messages']),
        readAt: textOf(fields['visitorReadAt']),
    };
}

/** The message the service took. */
export function sentMessageOf(answer: unknown): IKcSupport.Message {
    return messageOf(fieldsOf(answer)['message']);
}

/** The news of one message of the feed; an empty one only holds the connection. */
export function newsOf(body: unknown): IKcSupport.News {
    const fields: TFields = fieldsOf(body);

    return { messages: messagesOf(fields['messages']), readAt: textOf(fields['visitorReadAt']) };
}

const REFUSALS: Readonly<Record<string, EKcSupportRefusal>> = {
    unauthenticated: EKcSupportRefusal.NoConversation,
    not_found: EKcSupportRefusal.NoConversation,
    permission_denied: EKcSupportRefusal.CaptchaFailed,
    already_exists: EKcSupportRefusal.AlreadyStarted,
};

/** The reason of a refusal by the body the service sends with it. */
export function supportRefusalOf(body: unknown): EKcSupportRefusal {
    return REFUSALS[textOf(fieldsOf(body)['code'])] ?? EKcSupportRefusal.Failed;
}

/** The later of two times the service wrote; an empty one is earlier than any. */
export function laterOf(left: string, right: string): string {
    return (Date.parse(right) || 0) > (Date.parse(left) || 0) ? right : left;
}

/** How many replies of the support came after the person last read the conversation. */
export function supportUnreadOf(conversation: IKcSupport.Conversation): number {
    const readAt: number = conversation.readAt === '' ? 0 : Date.parse(conversation.readAt);

    return conversation.messages.filter(
        (message: IKcSupport.Message): boolean => message.fromSupport && Date.parse(message.createdAt) > readAt
    ).length;
}

/** Whether the service has the message. */
function isTaken(message: IKcSupport.Message): boolean {
    return message.delivery === EKcSupportDelivery.Sent;
}

/**
 * The messages with the fresh ones among them, in the order of their time. A message comes once,
 * whether the feed or the answer brought it first, and the ones the service does not have yet stand
 * last. A fresh message of the person with the text of one that waits is that very one: the service
 * took it, and only its answer was lost or is late.
 */
export function withFresh(messages: readonly IKcSupport.Message[], fresh: readonly IKcSupport.Message[]): IKcSupport.Message[] {
    const known: Map<string, IKcSupport.Message> = new Map<string, IKcSupport.Message>(
        messages.map((message: IKcSupport.Message): [string, IKcSupport.Message] => [message.id, message])
    );
    fresh.forEach((message: IKcSupport.Message): void => {
        if (!known.has(message.id) && isTaken(message) && !message.fromSupport) {
            const twin: IKcSupport.Message | undefined = Array.from(known.values()).find(
                (item: IKcSupport.Message): boolean => !isTaken(item) && item.text === message.text
            );
            known.delete(twin?.id ?? '');
        }
        known.set(message.id, message);
    });
    const all: IKcSupport.Message[] = Array.from(known.values());
    const taken: IKcSupport.Message[] = all.filter(isTaken);
    taken.sort((left: IKcSupport.Message, right: IKcSupport.Message): number => Date.parse(left.createdAt) - Date.parse(right.createdAt));

    return [...taken, ...all.filter((message: IKcSupport.Message): boolean => !isTaken(message))];
}
