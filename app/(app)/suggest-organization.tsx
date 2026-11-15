/**
 * Invite an organization (decision 33, not in Figma). A volunteer suggests an NGO, church
 * group or school club they know. The iVoluntia team follows up, and the volunteer can also
 * send the organization a sign-up link themselves (credited to them).
 */
import { useState } from 'react';
import { Share, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { Button, Dialog, FormError, Screen, ScreenHeader, Text, TextField } from '@/components';
import { communityService } from '@/services';
import { makeStyles, spacing } from '@/theme';

export default function SuggestOrganization() {
  const styles = useStyles();
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const send = useMutation({ mutationFn: communityService.suggestOrganization });
  const nameError = submitted && !name.trim() ? 'Enter the organization’s name' : undefined;
  const contactError = submitted && !email.trim() && !phone.trim() ? 'Add an email or phone number' : undefined;

  const submit = () => {
    setSubmitted(true);
    if (!name.trim() || (!email.trim() && !phone.trim())) return;
    send.mutate({
      name: name.trim(),
      contactName: contactName.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      city: city.trim() || undefined,
      note: note.trim() || undefined,
    });
  };

  const shareLink = (url: string) =>
    Share.share({ message: `Hi! I volunteer on iVoluntia and I think ${name.trim()} should be on it too. It’s free to post programs and find volunteers: ${url}` });

  const done = () => {
    send.reset();
    router.back();
  };

  return (
    <Screen keyboard header={<ScreenHeader title="Invite an organization" back />} footer={<Button title="Send invitation" loading={send.isPending} onPress={submit} />}>
      <View style={styles.body}>
        <Text variant="body" color="textSecondary">
          Know an NGO, foundation, church group or school club that needs volunteers? Tell us and we’ll invite them to iVoluntia.
        </Text>
        <TextField label="Organization name" placeholder="e.g. Hope for Kids Foundation" value={name} onChangeText={setName} error={nameError} maxLength={120} />
        <TextField label="Contact person (optional)" placeholder="Who should we talk to?" value={contactName} onChangeText={setContactName} autoComplete="name" maxLength={80} />
        <TextField label="Email" placeholder="contact@organization.org" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" error={contactError} />
        <TextField label="Phone" placeholder="0800 000 0000" value={phone} onChangeText={setPhone} keyboardType="phone-pad" helper="Email or phone, at least one" />
        <TextField label="City (optional)" placeholder="e.g. Ibadan" value={city} onChangeText={setCity} maxLength={60} />
        <TextField label="Anything else? (optional)" placeholder="What they do, how you know them…" value={note} onChangeText={setNote} multiline maxLength={500} />
        {send.isError && <FormError message={send.error.message} />}
      </View>

      <Dialog
        visible={send.isSuccess}
        onClose={done}
        success
        title="Thank you!"
        message={`We’ll reach out to ${name.trim() || 'them'}. You can also send them the sign-up link yourself: when they join, it counts as your invitation.`}
        actions={[
          { label: 'Done', variant: 'outline', onPress: done },
          { label: 'Share link', onPress: () => send.data && void shareLink(send.data.inviteUrl) },
        ]}
      />
    </Screen>
  );
}

const useStyles = makeStyles(() => ({ body: { gap: spacing.lg } }));
