use super::*;

fn plain() -> Prose { Prose::new(&[]) }

#[test]
fn officialese_is_a_finding() {
    assert!(plain().dirty("Это является проблемой."));
    assert!(plain().dirty("We utilise it in order to win."));
    assert!(plain().dirty("Открыт пул-реквест."));
    assert!(!plain().dirty("Это проблема. We use it to win."));
}

#[test]
fn the_data_noun_passes_and_the_pronoun_does_not() {
    assert!(!plain().dirty("Данные стенда лежат в базе."));
    assert!(plain().dirty("Данные требования стоят в плане."));
}

#[test]
fn code_blocks_and_law_quotations_are_not_judged() {
    assert!(!plain().dirty("```\nэто является кодом\n```\nчисто"));
    assert!(!plain().dirty("Закон `docs/constitution/work-conduct.md` гласит:\n> это является законом\nчисто"));
    assert!(plain().dirty("Цитата:\n> это является цитатой"));
}

#[test]
fn the_named_heading_is_exempt() {
    assert!(!plain().dirty("## Данные\n"));
}

#[test]
fn the_tree_words_join_the_signs() {
    let tree = Prose::new(&["(?<![а-яёА-ЯЁ])гард[а-яё]*(?![а-яёА-ЯЁ])".to_string(), "(?<=broken".to_string()]);
    assert!(tree.dirty("Сработал гард."));
    assert!(!plain().dirty("Сработал гард."));
}

#[test]
fn a_sentence_over_forty_words_is_a_finding() {
    let long = vec!["слово"; 41].join(" ");
    assert!(plain().dirty(&long));
    let split = format!("{}. {}", vec!["слово"; 30].join(" "), vec!["слово"; 30].join(" "));
    assert!(!plain().dirty(&split));
    let titled = format!("**Заголовок.** {}", vec!["слово"; 39].join(" "));
    assert!(!plain().dirty(&titled));
}
