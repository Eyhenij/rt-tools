use super::*;

#[test]
fn digests_match_node_crypto() {
    assert_eq!(digest(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    assert_eq!(digest("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    assert_eq!(digest("план RT-4000\n"), "de80516e7b4b5a1ccd1b81b25d61531a1a9aca3bdac7f70d97c8efae4a8ee804");
}

#[test]
fn padding_edges_match_node_crypto() {
    assert_eq!(digest(&"x".repeat(55)), "d5e285683cd4efc02d021a5c62014694958901005d6f71e89e0989fac77e4072");
    assert_eq!(digest(&"x".repeat(56)), "04c26261370ee7541549d16dee320c723e3fd14671e66a099afe0a377c16888e");
    assert_eq!(digest(&"x".repeat(64)), "7ce100971f64e7001e8fe5a51973ecdfe1ced42befe7ee8d5fd6219506b5393c");
}
