import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { APIRequestContext, APIResponse, expect, test } from '@playwright/test';

import { KEYCLOAK_ORIGIN, PEOPLE, REALM } from '../stand/stand.mjs';

/** The compose file of the stand: the suite runs as an ES module, where `__dirname` is not defined. */
const STAND_COMPOSE: string = fileURLToPath(new URL('../../../deploy/auth/compose.yml', import.meta.url));

/** The people of the realm: accounts without a link to a service client, as the rollout counts them. */
async function people(request: APIRequestContext): Promise<string[]> {
    // The master admin of the stand is a test value of its compose file: the stand is local.
    const issued: APIResponse = await request.post(`${KEYCLOAK_ORIGIN}/realms/master/protocol/openid-connect/token`, {
        form: { grant_type: 'password', client_id: 'admin-cli', username: 'admin', password: 'admin' },
    });
    const { access_token: token } = (await issued.json()) as { access_token: string };
    const answer: APIResponse = await request.get(`${KEYCLOAK_ORIGIN}/admin/realms/${REALM}/users?max=1000&briefRepresentation=true`, {
        headers: { authorization: `Bearer ${token}` },
    });
    expect(answer.status()).toBe(200);
    const users: { email?: string; serviceAccountClientId?: string }[] = (await answer.json()) as {
        email?: string;
        serviceAccountClientId?: string;
    }[];

    return users
        .filter((user: { serviceAccountClientId?: string }): boolean => !user.serviceAccountClientId)
        .map((user: { email?: string }): string => String(user.email))
        .sort();
}

test.describe('the people of the node', () => {
    test('SC-AUTH-144 — the people of a realm stay when the realms are applied again', async ({ request }) => {
        const before: string[] = await people(request);
        expect(before).toEqual(expect.arrayContaining(Object.values(PEOPLE).map((person: { email: string }): string => person.email)));

        // The same loader the rollout runs after the restart of Keycloak.
        execFileSync('docker', ['compose', '-f', STAND_COMPOSE, 'run', '--rm', 'keycloak-config'], {
            stdio: ['ignore', 'ignore', 'pipe'],
        });

        expect(await people(request)).toEqual(before);
    });
});
