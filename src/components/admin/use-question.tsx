"use client"

import React, { useRef, useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { focusAgain } from '@/lib/focus';
import { saveErrorText } from '@/lib/save-error';

/** What the admin asks before something gets lost. */
export interface Question {
  title: string;
  detail: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  /** Runs while the dialog stays open, so that it can be tried again when it fails. */
  work?: () => Promise<void>;
  busyLabel?: string;
  failTitle?: string;
  /** Runs once the dialog is gone. Until then the dialog holds on to the focus. */
  then?: () => void;
}

export function useQuestion() {
  const { toast } = useToast();
  // The question stays after the answer: its text is still on screen while the dialog fades out.
  const [question, setQuestion] = useState<Question | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const askedFrom = useRef<Element | null>(null);
  const next = useRef<(() => void) | undefined>(undefined);

  const ask = (newQuestion: Question) => {
    if (!isAsking) askedFrom.current = document.activeElement;
    setQuestion(newQuestion);
    setIsAsking(true);
  };

  const dismiss = () => {
    if (!isBusy) setIsAsking(false);
  };

  const confirm = async () => {
    if (!question || isBusy) return;
    if (question.work) {
      setIsBusy(true);
      try {
        // Firestore waits for a connection without saying so, and the question would stay locked until then.
        if (!navigator.onLine) throw new Error('Internet putus, jadi belum ada yang berubah. Coba lagi setelah tersambung.');
        await question.work();
      } catch (error) {
        toast({
          variant: 'destructive',
          title: question.failTitle,
          description: saveErrorText(error),
        });
        return;
      } finally {
        setIsBusy(false);
      }
    }
    next.current = question.then;
    setIsAsking(false);
  };

  const dialog = (
    <AlertDialog open={isAsking} onOpenChange={(open) => { if (!open) dismiss(); }}>
      <AlertDialogContent
        className="max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl"
        onCloseAutoFocus={(event) => {
          // Radix hands the focus to the dialog's trigger. This dialog has none, so it would get lost.
          event.preventDefault();
          const goOn = next.current;
          next.current = undefined;
          if (goOn) goOn();
          else focusAgain(askedFrom.current);
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{question?.title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-left">{question?.detail}</div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isBusy} className="h-11 rounded-xl">{question?.cancelLabel ?? 'Batal'}</AlertDialogCancel>
          <AlertDialogAction
            disabled={isBusy}
            onClick={(event) => {
              event.preventDefault();
              void confirm();
            }}
            className="h-11 rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isBusy ? <><Loader2 aria-hidden className="animate-spin" /> {question?.busyLabel}</> : question?.confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { ask, dismiss, isAsking, dialog };
}
