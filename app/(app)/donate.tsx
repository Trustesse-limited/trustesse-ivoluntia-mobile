/**
 * Make a donation (Flow 6). Figma: 3014:1189 (empty), 4761:8169 (filled), 4977:8274 (to
 * iVoluntia), 3277:7912 (redirecting to payment), 4977:8246 (Donation Successful).
 *
 * `/donate?programId=…` donates to a program; `/donate` (Home header "Donate") donates to
 * iVoluntia itself. Continue stays disabled until there's a valid amount and a payment method.
 * Payments are mocked (decision 5): no browser opens; the payment is confirmed straight away.
 */
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Dialog, FormError, QueryState, RadioOption, Screen, ScreenHeader, Skeleton, Tag, Text, TextField } from '@/components';
import { OrgBanner } from '@/features/organizations/OrgBanner';
import { donationService, getProgram, queryKeys } from '@/services';
import { colors, radii, spacing } from '@/theme';
import type { Donation, PaymentMethod, Program } from '@/types';
import { formatMoney } from '@/utils/format';

const PRESETS = [500, 1_000, 2_000, 5_000, 10_000, 20_000];
const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'paystack', label: 'Paystack' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'flutterwave', label: 'Flutterwave' },
  { value: 'interswitch', label: 'Interswitch' },
];
const METHOD_NAME: Record<PaymentMethod, string> = { paystack: 'Paystack', bank_transfer: 'the bank transfer page', flutterwave: 'Flutterwave', interswitch: 'Interswitch' };
const LOGO = require('@assets/images/onboarding/logo.png');

export default function Donate() {
  const { programId } = useLocalSearchParams<{ programId?: string }>();
  const program = useQuery({ queryKey: queryKeys.program(programId ?? ''), queryFn: () => getProgram(programId!), enabled: !!programId });

  if (!programId) return <DonateForm />;
  return (
    <QueryState
      query={program}
      loading={
        <Screen header={<ScreenHeader title="Make a donation" back />}>
          <Skeleton height={90} radius={radii.lg} />
        </Screen>
      }
    >
      {(p) => <DonateForm program={p} />}
    </QueryState>
  );
}

function DonateForm({ program }: { program?: Program }) {
  const qc = useQueryClient();
  const [preset, setPreset] = useState<number>();
  const [custom, setCustom] = useState('');
  const [message, setMessage] = useState('');
  const [method, setMethod] = useState<PaymentMethod>();
  const [result, setResult] = useState<Donation>();
  // Keep showing the last result while the dialog fades out (see JoinDialogs).
  const [shown, setShown] = useState<Donation>();
  if (result && result !== shown) setShown(result);

  const amount = custom ? Number(custom) : (preset ?? 0);
  const valid = amount >= donationService.MIN_DONATION && !!method;
  const recipient = program ? program.organization.name : 'iVoluntia';

  const donate = useMutation({
    // Real API: create → open the checkout page → verify on return. The mock verifies right away.
    mutationFn: async () => {
      const intent = await donationService.createDonation({
        programId: program?.id,
        amount: { amount, currency: 'NGN' },
        message,
        paymentMethod: method!,
      });
      return donationService.verifyDonation(intent.reference);
    },
    onSuccess: (d) => {
      setResult(d);
      if (d.status === 'successful' && program) {
        qc.invalidateQueries({ queryKey: queryKeys.program(program.id) }); // raised amount
        qc.invalidateQueries({ queryKey: ['programs'] });
      }
    },
  });

  if (donate.isPending) return <Redirecting method={method!} />;

  const success = shown?.status === 'successful';
  const thanksFor = program ? program.title : 'iVoluntia';
  const closeThen = (next?: () => void) => () => {
    setResult(undefined);
    next?.();
  };

  return (
    <Screen
      keyboard
      header={<ScreenHeader title="Make a donation" back />}
      footer={
        <Button title={valid ? `Continue · ${formatMoney({ amount, currency: 'NGN' })}` : 'Continue'} disabled={!valid} onPress={() => donate.mutate()} />
      }
    >
      <View style={styles.body}>
        {program ? (
          <OrgBanner
            organization={{ name: program.title, logoUrl: program.organization.logoUrl, type: program.organization.name }}
            compactTitle
          />
        ) : (
          <OrgBanner organization={{ name: 'iVoluntia', type: 'Your donation keeps iVoluntia running' }} logoSource={LOGO} />
        )}

        <View style={styles.group}>
          <Text variant="title" accessibilityRole="header">
            Choose Amount
          </Text>
          <View style={styles.presets} accessibilityRole="radiogroup">
            {PRESETS.map((n) => (
              <Tag
                key={n}
                label={formatMoney({ amount: n, currency: 'NGN' })}
                selected={!custom && preset === n}
                onPress={() => {
                  setPreset(n);
                  setCustom('');
                }}
              />
            ))}
          </View>
          <TextField
            placeholder="Enter amount"
            leftIcon="naira"
            keyboardType="number-pad"
            value={custom ? Number(custom).toLocaleString('en-NG') : ''}
            onChangeText={(t) => setCustom(t.replace(/\D/g, '').slice(0, 9))}
            accessibilityLabel="Other amount in naira"
            error={custom && Number(custom) < donationService.MIN_DONATION ? `The minimum is ₦${donationService.MIN_DONATION}.` : undefined}
          />
        </View>

        <TextField
          label={`Leave a message for ${recipient} (Optional)`}
          placeholder="Message"
          multiline
          value={message}
          onChangeText={setMessage}
          maxLength={300}
        />

        <View style={styles.group}>
          <Text variant="inputLabel">Select Payment Method:</Text>
          <View style={styles.methods} accessibilityRole="radiogroup">
            {METHODS.map((m) => (
              <RadioOption key={m.value} label={m.label} selected={method === m.value} onPress={() => setMethod(m.value)} />
            ))}
          </View>
        </View>

        {donate.isError && <FormError message={donate.error.message} />}
      </View>

      <Dialog
        visible={!!result}
        onClose={() => setResult(undefined)}
        success={success}
        title={success ? 'Donation Successful' : 'Payment Not Completed'}
        message={
          success
            ? `Thank you for supporting ${thanksFor}.`
            : 'Your payment didn’t go through and you haven’t been charged. You can try again.'
        }
        actions={
          success
            ? [
                { label: 'Close', variant: 'outline', onPress: closeThen(router.back) },
                // My donations lives in the Activity tab (Flow 8).
                { label: 'View my donations', onPress: closeThen(() => router.navigate('/activity')) },
              ]
            : [
                { label: 'Close', variant: 'outline', onPress: closeThen() },
                { label: 'Try again', onPress: closeThen(() => donate.mutate()) },
              ]
        }
      />
    </Screen>
  );
}

/** Figma 3277:7912: shown while the payment page is being prepared and confirmed. */
function Redirecting({ method }: { method: PaymentMethod }) {
  return (
    <Screen header={<ScreenHeader title="Make a donation" />} contentStyle={styles.redirect}>
      <View style={styles.redirectBody} accessibilityLiveRegion="polite">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text variant="title" align="center">
          You’re almost there!
        </Text>
        <Text variant="body" color="textSecondary" align="center">
          We’re redirecting you to {METHOD_NAME[method]} to complete your donation.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xl },
  group: { gap: spacing.md },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  methods: { gap: spacing.md },
  redirect: { justifyContent: 'center' },
  redirectBody: { alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.xl },
});
