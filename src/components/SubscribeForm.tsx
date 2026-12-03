import SubscribeFormClient from "./SubscribeFormClient";

export default function SubscribeForm() {
  const localTesting = process.env.NODE_ENV === "development" &&
    process.env.LOCAL_TESTING?.trim().toLowerCase() === "true";
  return <SubscribeFormClient localTesting={localTesting}/>;
}
