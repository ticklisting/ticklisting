# pip install cryptography
import base64, hashlib, json, os
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

def b64url(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))

# pinned once from https://gw.ticklisting.com/v1/keys (gatewayKeys[].publicKey)
GATEWAY_KEY = Ed25519PublicKey.from_public_bytes(b64url(os.environ["TICKLISTING_GATEWAY_KEY"]))

def is_ours(signal):
    proof = signal.get("proof")
    if not proof or not proof.get("gateway"):
        return False
    body = dict(signal, proof={"prevHash": proof["prevHash"], "detector": proof["detector"]})
    canon = json.dumps(body, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    if "sha256:" + hashlib.sha256(canon.encode()).hexdigest() != proof["hash"]:
        return False
    sealed = f"tl-gateway/v0.2\n{signal['signalSeq']}\n{proof['hash']}".encode()
    try:
        GATEWAY_KEY.verify(b64url(proof["gateway"]["sig"]), sealed)
        return True
    except InvalidSignature:
        return False
