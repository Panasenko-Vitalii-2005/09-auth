import type { Metadata } from "next";
import Hw5LoginForm from "./Hw5LoginForm";

export const metadata: Metadata = {
  title: "HW #5 login | NoteHub",
  robots: { index: false, follow: false },
};

export default function Hw5LoginPage() {
  return <Hw5LoginForm />;
}
