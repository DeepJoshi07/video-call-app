import React, { useRef } from "react";
import { useCallback, useEffect, useState } from "react";
import { useSocket } from "../context/SocketProvider";
import ReactPlayer from "react-player";

function Room() {
  const socket = useSocket();
  const [remoteSocketId, setRemoteSocketId] = useState(null);
  const [myStream, setMyStream] = useState(null);
  // const [myStreamUrl, setMyStreamUrl] = useState(null);
  const videoRef = useRef(null);

  const handleUserJoined = useCallback(({ email, id }) => {
    console.log(`Email : ${email} joined room`);
    setRemoteSocketId(id);
  }, []);

  useEffect(() => {
    socket.on("user_joined", handleUserJoined);

    return () => socket.off("user_joined", handleUserJoined);
  }, [socket, handleUserJoined]);

  const handleCallUser = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    //  audio: true
    setMyStream(stream);
    
  }, []);

  useEffect(()=>{
    if (myStream && videoRef.current) {
      videoRef.current.srcObject = myStream;
    }
  },[myStream])

  return (
    <div className="text-white flex flex-col justify-center items-center gap-10">
      <h1 className="text-4xl">Room</h1>
      <p className="text-3xl">
        {remoteSocketId ? `Connected with ${remoteSocketId}` : "No one in room"}
      </p>
      {remoteSocketId && (
        <button
          onClick={handleCallUser}
          type="submit"
          className="flex w-50 justify-center rounded-md bg-indigo-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          Start Call
        </button>
      )}
      {myStream && (
        <video
          ref={videoRef}
          className="p-2 border-2 border-white border-r-2"
          autoPlay
          muted
          playsInline
          width="500"
          height="300"
        />
      )}
    </div>
  );
}

export default Room;
