const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
});

export async function createOffer() {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    return offer;
}

export async function createAnswer(offer) {
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const ans = await pc.createAnswer();
    await pc.setLocalDescription(ans);
    return ans;
}

export async function setRemoteAnswer(ans) {
    await pc.setRemoteDescription(new RTCSessionDescription(ans));
}

export async function addIceCandidate(candidate) {
    try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (e) {
        console.error("ICE candidate error:", e);
    }
}

export function addTracks(stream) {
    stream.getTracks().forEach((track) => {
        if (!pc.getSenders().find((s) => s.track === track)) {
            pc.addTrack(track, stream);
        }
    });
}

export default pc;
