import { Loader } from "@components/Loader";
import { ModalWindow } from "@components/ModalWindow";
import { RoomContent } from "@components/RoomContent";
import { RoomInfo } from "@components/RoomInfo";
import { RoomPanel } from "@components/RoomPanel";
import { FinishedGameForm } from "@forms/FinishedGameForm";
import type { IInitialState } from "@interfaces/store.interface";
import { socketService } from "@services/SocketService";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { Navigate, useParams } from "react-router-dom";



export const RoomPage = () => {
  let { roomId } = useParams<{ roomId: string }>();
  // если без параметра
  roomId = roomId?.trim();
  if (!roomId) return <Navigate to="/404" />;

  const {room} = useSelector((state:IInitialState) => state.temp.room);
  const {user} = useSelector((state: IInitialState) => state.constant.auth);

  useEffect(() => {
    // войти в комнату
    socketService.sendMessage('joinRoom', { roomId:roomId });
  }, [roomId]);

  return (
    <div id="room">
      <Loader requireds={[!!room, !!user]}>
        <RoomInfo />
        <RoomPanel/>
        <RoomContent/>
      </Loader>

      <ModalWindow isNotClose={true} useTrigger="finishedGame" element={<FinishedGameForm/>} defaultShow={false} />
    </div>
  );
};