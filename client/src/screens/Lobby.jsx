import { useNavigate } from "react-router-dom";
import React, { useCallback, useEffect, useState } from "react";
import { SlScreenDesktop } from "react-icons/sl";
import { useSocket } from "../context/SocketProvider";

function Lobby() {
  const [email, setEmail] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const socket = useSocket();
  const navigate = useNavigate();

  const handleSubmitForm = useCallback(
    (e) => {
      e.preventDefault();
      socket.emit("join_room", { email, roomNumber });
    },
    [email, roomNumber, socket],
  );

  const handleJoinRoom = useCallback(
    (data) => {
      const { email, roomNumber } = data;
      navigate(`/room/${roomNumber}`);
    },
    [navigate],
  );

  useEffect(() => {
    socket.on("joined_room", handleJoinRoom);
    return () => socket.off("joined_room", handleJoinRoom);
  }, [socket, handleJoinRoom]);

  return (
    <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <div className="mx-auto h-10 w-auto flex justify-center items-center">
          <SlScreenDesktop size={60} color={"#3F51B5"} />
        </div>
        {/* className="mx-auto h-10 w-auto" */}
        <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-white">
          Lobby
        </h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <form onSubmit={handleSubmitForm} className="space-y-6">
          <div>
            <label
              htmlFor="email"
              className="block text-sm/6 font-medium text-gray-100"
            >
              Email address
            </label>
            <div className="mt-2">
              <input
                id="email"
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-sm/6 font-medium text-gray-100"
              >
                Room number
              </label>
            </div>
            <div className="mt-2">
              <input
                id="room"
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                name="room-number"
                required
                autoComplete="current-room-number"
                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="flex w-full justify-center rounded-md bg-indigo-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              Join
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Lobby;
