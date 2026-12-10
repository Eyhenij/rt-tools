use super::*;

const TABLE: &str = r#"{"night":{"ask":"night {list}","tail":"tail {list}"},"hooks":[{"file":"a.sh","asks":"own"},{"file":"b.sh","kind":"shell"}],
"rows":[{"area":"x","hook":"a.sh","action":"edit","when":{"k":"yes"},"decision":"deny","move":"fix","says":"s","probe":{"setup":"big"},"text":"no","tail":true}],
"states":[{"area":"x","hook":"a.sh","action":"edit","when":{"k":"no"},"says":"s","probe":{}}]}"#;

#[test]
fn the_rows_hooks_and_night_words_are_read() {
    let t = Table::from_text(TABLE, false).unwrap();
    assert_eq!(t.rows.len(), 1);
    assert_eq!(t.rows[0].moves_to.as_deref(), Some("fix"));
    assert_eq!(t.rows[0].tail, Some(true));
    assert_eq!(t.hooks[0].asks.as_deref(), Some("own"));
    assert_eq!(t.hooks[1].asks, None);
    assert_eq!(t.night.unwrap().ask.as_deref(), Some("night {list}"));
}

#[test]
fn the_states_are_read_only_when_asked() {
    assert!(Table::from_text(TABLE, false).unwrap().states.is_empty());
    assert_eq!(Table::from_text(TABLE, true).unwrap().states.len(), 1);
}

#[test]
fn the_layout_header_line_is_dropped() {
    let laid = format!("# rt-kit v0.46.0 · checks/decision-table.json · abc\n{TABLE}");
    assert_eq!(Table::from_text(&laid, false).unwrap().rows.len(), 1);
}

#[test]
fn a_text_that_is_not_a_table_is_none() {
    assert!(Table::from_text("not json", false).is_none());
    assert!(Table::from_text("# header only", false).is_none());
    assert!(Table::load(std::path::Path::new("/nonexistent/table.json"), false).is_none());
}

#[test]
fn a_row_without_text_move_or_tail_reads_as_absent() {
    let t = Table::from_text(r#"{"rows":[{"hook":"a.sh","action":"x","decision":"allow"}]}"#, false).unwrap();
    assert_eq!(t.rows[0].text, None);
    assert_eq!(t.rows[0].moves_to, None);
    assert!(t.rows[0].when.is_empty());
}
