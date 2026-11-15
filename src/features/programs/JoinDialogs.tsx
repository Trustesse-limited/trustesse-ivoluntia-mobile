import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Dialog, Text, type DialogProps } from '@/components';
import { fonts } from '@/theme';
import type { Program } from '@/types';
import { formatDate } from '@/utils/format';
import { isWaitlist } from '@/utils/participation';

/** Which join popup is showing. */
export type JoinStep = 'confirm' | 'pending' | 'approved' | 'already' | null;

/**
 * The join popups, shared by Program details and the "provide documents" screen:
 * - confirm  (Figma 3198:8034) "Join Program?" Cancel / Confirm
 * - pending  (Figma 1942:186)  request sent, being reviewed by the admin: "Got it"
 * - approved (improvised)      joined straight away: iVoluntia challenges and organization invitations (decision 33)
 * - already  (Figma 3201:8052) "Close" / "View Activity"
 *
 * It's ONE dialog whose content changes, not three: on iOS, closing one modal and
 * opening another at the same moment can silently fail.
 */
export function JoinDialogs({
  program,
  step,
  onClose,
  onConfirm,
  confirming,
  onDone,
}: {
  program: Program;
  step: JoinStep;
  onClose: () => void;
  onConfirm: () => void;
  confirming: boolean;
  /** After "Got it" (the documents screen goes back to details here). */
  onDone?: () => void;
}) {
  // Keep showing the last step's content while the dialog fades out
  // ("adjust state during render": React re-renders straight away, no effect needed).
  const [shown, setShown] = useState<Exclude<JoinStep, null>>('confirm');
  if (step && step !== shown) setShown(step);

  const done = () => {
    onClose();
    onDone?.();
  };
  const waitlist = isWaitlist(program);
  const starts = formatDate(program.startDate);
  const meetingNote = program.requiresMeeting ? ' This program includes a short meeting: the organizer will email you times to choose from.' : '';

  const content: Record<Exclude<JoinStep, null>, Omit<DialogProps, 'visible' | 'onClose'>> = {
    confirm: {
      title: waitlist ? 'Join Waiting List?' : 'Join Program?',
      dismissable: !confirming,
      message: (
        <Text variant="bodyItalic" color="textTertiary" align="center">
          {waitlist ? `This program starts on ${starts}. Join the waiting list for ` : 'Are you sure you want to join '}
          <Text variant="bodyItalic" color="textTertiary" style={styles.emphasis}>
            “{program.title}”
          </Text>
          {waitlist
            ? '? The organizer will review your request, and you’ll become a volunteer when it starts.'
            : '? The organizer will review your request before you’re approved.'}
        </Text>
      ),
      actions: [
        { label: 'Cancel', variant: 'outline', onPress: onClose },
        { label: 'Confirm', onPress: onConfirm, loading: confirming },
      ],
    },
    pending: {
      success: true,
      title: waitlist ? 'You’re on the Waiting List' : 'Request Sent',
      message: waitlist
        ? `“${program.title}” starts on ${starts}. The organizer will review your request before then, and we’ll email and notify you when it starts.${meetingNote}`
        : `Your request to join “${program.title}” is being reviewed by the organizer. We’ll notify you once it’s approved.${meetingNote}`,
      actions: [{ label: 'Got it', onPress: done }],
    },
    approved: {
      success: true,
      title: 'You’re In!',
      message: program.isChallenge
        ? `You’ve joined “${program.title}”. Do the challenge, then come back to this page and upload a photo as proof.`
        : waitlist
          ? `You’ve been invited, so you’re approved for “${program.title}”. You’ll become a volunteer when it starts on ${starts}.`
          : `You’ve been invited, so you’re approved for “${program.title}”. Welcome aboard!`,
      actions: [{ label: 'Got it', onPress: done }],
    },
    already: {
      title: 'Already Joined',
      message: 'You’re already part of this program, or your request is waiting for approval.',
      actions: [
        { label: 'Close', variant: 'outline', onPress: onClose },
        {
          label: 'View Activity',
          onPress: () => {
            onClose();
            router.navigate('/activity');
          },
        },
      ],
    },
  };

  const c = content[shown];
  const closeAction = shown === 'pending' || shown === 'approved' ? done : onClose;
  return <Dialog visible={step !== null} onClose={confirming ? () => {} : closeAction} {...c} />;
}

const styles = StyleSheet.create({ emphasis: { fontFamily: fonts.semiBoldItalic } });
