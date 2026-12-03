import { useState } from 'react';
import { enqueueSnackbar } from 'twenty-sdk/front-component';
import { Button, Field, Input, Textarea } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { EMAIL_TEMPLATES } from 'src/constants/email-templates';
import { sendDealEmail } from 'src/front-components/utils/send-deal-email.util';
import { fillTemplate } from 'src/utils/fill-template.util';

type Props = {
  to: string;
  firstName: string;
  companyName: string;
  onClose: () => void;
};

export const EmailComposer = ({ to, firstName, companyName, onClose }: Props) => {
  const theme = useTheme();
  const values = { voornaam: firstName, bedrijf: companyName };
  const [templateId, setTemplateId] = useState(EMAIL_TEMPLATES[0].id);
  const [subject, setSubject] = useState(fillTemplate(EMAIL_TEMPLATES[0].subject, values));
  const [body, setBody] = useState(fillTemplate(EMAIL_TEMPLATES[0].body, values));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const useTemplate = (id: string) => {
    const template = EMAIL_TEMPLATES.find((item) => item.id === id);
    if (!template) return;
    setTemplateId(id);
    setSubject(fillTemplate(template.subject, values));
    setBody(fillTemplate(template.body, values));
  };

  const send = async () => {
    setSending(true);
    setError(null);
    try {
      await sendDealEmail(to, subject, body);
      await enqueueSnackbar({ message: 'E-mail verstuurd', variant: 'success' });
      onClose();
    } catch (sendError) {
      setError(`Versturen is niet gelukt: ${sendError instanceof Error ? sendError.message : 'onbekende fout'}`);
      setSending(false);
    }
  };

  const fieldStyle = { display: 'flex', flexDirection: 'column' as const, gap: theme.spacing[1] };
  const labelStyle = { color: theme.font.color.secondary };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[3] }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: theme.spacing[1] }}>
        {EMAIL_TEMPLATES.map((template) => (
          <Button
            key={template.id}
            size="sm"
            variant={templateId === template.id ? 'soft' : 'ghost'}
            color={templateId === template.id ? 'accent' : 'neutral'}
            aria-pressed={templateId === template.id}
            style={templateId === template.id ? { color: theme.font.color.primary } : undefined}
            onClick={() => useTemplate(template.id)}
          >
            {template.label}
          </Button>
        ))}
      </div>
      <Text style={labelStyle}>Aan: {to}</Text>
      <Field.Root style={fieldStyle}>
        <Field.Label style={labelStyle}>Onderwerp</Field.Label>
        <Input value={subject} onChange={(event) => setSubject(event.target.value)} />
      </Field.Root>
      <Textarea
        aria-label="Bericht"
        autoResize
        maxRows={14}
        value={body}
        onValueChange={setBody}
      />
      {error !== null && <Text style={{ color: theme.color.red }}>{error}</Text>}
      <div style={{ display: 'flex', gap: theme.spacing[2] }}>
        <Button
          size="sm"
          variant="solid"
          color="accent"
          loading={sending}
          disabled={sending || subject.trim() === '' || body.trim() === ''}
          onClick={send}
        >
          Versturen
        </Button>
        <Button size="sm" variant="ghost" color="neutral" disabled={sending} onClick={onClose}>
          Annuleren
        </Button>
      </div>
    </div>
  );
};
