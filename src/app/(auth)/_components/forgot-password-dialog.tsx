import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/shadcn/alert-dialog";
import { Button } from "@/components/shadcn/button";

export function ForgotPasswordDialog() {
  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button variant="link" className="ml-auto px-0 inline-block text-sm underline-offset-4 hover:underline">
            Forgot your password?
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Forgot Password</AlertDialogTitle>
          <AlertDialogDescription>
            You need to contact the administrator to reset your password. Please reach out to support for assistance.
          </AlertDialogDescription>
          <AlertDialogDescription>
            <a href="mailto:dev.crownix@proton.me" className="text-blue-500 hover:underline! no-underline!">
              Contact Support
            </a>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Okay</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
