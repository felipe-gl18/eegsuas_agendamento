import { AlertCircleIcon } from "lucide-react";

import { Alert, AlertDescription } from "../../components/ui/alert";

export default function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <Alert variant="destructive" role="alert">
      <AlertCircleIcon />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
