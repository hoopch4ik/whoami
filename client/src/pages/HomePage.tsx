import { Auth } from "@components/Auth";
import { Menu } from "@components/Menu";
import type { IInitialState } from "@interfaces/store.interface";
import { useSelector } from "react-redux";


export const HomePage = () => {
    const {isAuth} = useSelector((state:IInitialState) => state.constant.auth);

  if (isAuth) {
    return <Menu/>;
  } else {
    return <Auth/>;
  }
}