import React, { useEffect, useRef, useState, useCallback } from "react";
import { useSocket } from "../context/SocketProvider";
import pc, {
  createOffer,
  createAnswer,
  setRemoteAnswer,
  addIceCandidate,
  addTracks,
} from "../service/peer";

export default function Room() {
  const socket = useSocket();
  const [remoteSocketId, setRemoteSocketId] = useState(null);
  const [callStarted, setCallStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const localRef = useRef(null);
  const remoteRef = useRef(null);
  const localStream = useRef(null);

  const startMedia = useCallback(async () => {
    if (localStream.current) return localStream.current;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: { echoCancellation: true, noiseSuppression: true },
    });
    localStream.current = stream;
    if (localRef.current) localRef.current.srcObject = stream;
    return stream;
  }, []);

  const toggleMute = useCallback(() => {
    localStream.current?.getAudioTracks().forEach((t) => (t.enabled = muted));
    setMuted((m) => !m);
  }, [muted]);

  // peer connection events
  useEffect(() => {
    pc.ontrack = (ev) => {
      if (remoteRef.current) remoteRef.current.srcObject = ev.streams[0];
    };
    pc.onicecandidate = (ev) => {
      if (ev.candidate && remoteSocketId)
        socket.emit("ice_candidate", {
          to: remoteSocketId,
          candidate: ev.candidate,
        });
    };
    return () => {
      pc.ontrack = null;
      pc.onicecandidate = null;
    };
  }, [socket, remoteSocketId]);

  const handleIncommingCall = useCallback(async ({ from, offer }) => {
    setRemoteSocketId(from);
    const stream = await startMedia();
    addTracks(stream);
    const ans = await createAnswer(offer);
    socket.emit("call_accepted", { to: from, ans });
    setCallStarted(true);

  }, [socket, startMedia]);

  // socket events
  useEffect(() => {
    socket.on("user_joined", ({ id }) => setRemoteSocketId(id));

    socket.on("incomming_call",handleIncommingCall );

    socket.on("call_accepted", async ({ ans }) => await setRemoteAnswer(ans));
    socket.on(
      "ice_candidate",
      async ({ candidate }) => await addIceCandidate(candidate)
      
    );

    return () => {
      socket.off("user_joined");
      socket.off("incomming_call");
      socket.off("call_accepted");
      socket.off("ice_candidate");
    };
  }, [socket, startMedia]);

  // start camera on mount
  useEffect(() => {
    startMedia();
  }, [startMedia]);

  const handleCallUser = useCallback(async () => {
    const stream = await startMedia();
    addTracks(stream);
    const offer = await createOffer();
    socket.emit("user_call", { to: remoteSocketId, offer });
    setCallStarted(true);
  }, [socket, remoteSocketId, startMedia]);

  return (
    <div className="text-white flex flex-col justify-center items-center gap-10">
      <h1 className="text-4xl">Room</h1>
      <p className="text-3xl">
        {remoteSocketId ? `Connected with ${remoteSocketId}` : "No one in room"}
      </p>

      <div className="flex gap-4">
        {remoteSocketId && !callStarted && (
          <button
            onClick={handleCallUser}
            type="button"
            className="flex justify-center rounded-md bg-indigo-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-indigo-400"
          >
            Start Call
          </button>
        )}
        
      </div>

      <div className="flex justify-center relative border-2 rounded-xl border-white">
        <video
          ref={localRef}
          autoPlay
          muted
          playsInline
          width="200"
          className="z-10 absolute bottom-2 rounded-xl left-2 border-2 border-green-500"
        />
        <video
          ref={remoteRef}
          autoPlay
          playsInline
          width="900"
          className="border-2 rounded-xl border-blue-500"
        />
        {callStarted && (
          <button
            onClick={toggleMute}
            type="button"
            className="flex justify-center h-8 absolute bottom-2 rounded-md bg-red-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-red-400"
          >
            {muted ? "Unmute" : "Mute"}
          </button>
        )}
      </div>
    </div>
  );
}
