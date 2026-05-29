import { LogBox } from "react-native";
import RestaurantDashboard from "../screens/RestaurantDashboard";

LogBox.ignoreLogs([
  '"shadow*" style props are deprecated',
  "props.pointerEvents is deprecated",
]);

export default function App() {
  return <RestaurantDashboard />;
}
