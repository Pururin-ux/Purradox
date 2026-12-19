import { BrowserRouter } from "react-router-dom";
import AppRoutes from "@/app/AppRoutes";
import RouteNavigation from "@/app/RouteNavigation";
import { useTouchPressDelegation } from "@/lib/useTouchPress";

export default function App() {
  useTouchPressDelegation();

  return (
    <BrowserRouter>
      <RouteNavigation />
      <AppRoutes />
    </BrowserRouter>
  );
}
