import "expo-router/entry";
import { registerWidgetTaskHandler } from "react-native-android-widget";

import "@/lib/background";
import { widgetTaskHandler } from "@/widget/agenda";

registerWidgetTaskHandler(widgetTaskHandler);
