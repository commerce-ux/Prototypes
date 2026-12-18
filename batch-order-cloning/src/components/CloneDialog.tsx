import {
  Button,
  Callout,
  FileTrigger,
  Link,
  ModalDialog,
  ModalDialogActions,
  ModalDialogBody,
  NumberField,
  Radio,
  RadioGroup,
  Stack,
  Text,
} from '@cimpress-ui/react';
import { useEffect, useState } from 'react';
import { SAMPLE_CSV, type Stage } from '../data';

interface Props {
  stage: Stage;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (opts: { count: number } | { upload: true }) => void;
}

const SAMPLE_HREF = `data:text/csv;charset=utf-8,${encodeURIComponent(SAMPLE_CSV)}`;

export function CloneDialog({ stage, isOpen, onOpenChange, onConfirm }: Props) {
  const [mode, setMode] = useState<'upload' | 'later'>('later');
  const [count, setCount] = useState<number | null>(2);
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(stage === 2 ? 'upload' : 'later');
      setCount(2);
      setFileName(null);
    }
  }, [isOpen, stage]);

  const valid = mode === 'upload' ? !!fileName : !!count && count >= 1 && count <= 50;

  return (
    <ModalDialog title="Clone cart" isOpen={isOpen} onOpenChange={onOpenChange} size="medium">
      {({ close }) => (
        <>
          <ModalDialogBody>
            <Stack gap={16}>
              <RadioGroup
                label="How do you want to clone the cart ?"
                direction="horizontal"
                value={mode}
                onChange={(v) => setMode(v as 'upload' | 'later')}
              >
                <Radio value="upload">Upload address list</Radio>
                <Radio value="later">I’ll add the addresses later</Radio>
              </RadioGroup>
              <div className="toolbar">
                <Stack gap={12}>
                  <Text as="h3" variant="medium-semibold">
                    {mode === 'upload' ? 'Upload address list' : 'Clone cart and add address later'}
                  </Text>
                  {mode === 'upload' ? (
                    <>
                      <Stack gap={4}>
                        <Text as="span" variant="medium">
                          Upload CSV <Text as="span" tone="critical">*</Text>
                        </Text>
                        <Stack gap={12} direction="horizontal" align="center" justify="space-between">
                          <Stack gap={12} direction="horizontal" align="center">
                            <FileTrigger acceptedFileTypes={['.csv', 'text/csv']} onSelect={(files) => setFileName(files?.[0]?.name ?? null)}>
                              <Button variant="secondary">Choose file</Button>
                            </FileTrigger>
                            <Text as="span" variant="medium">
                              {fileName ?? 'No file selected'}
                            </Text>
                          </Stack>
                          <Link href={SAMPLE_HREF} download="address-list-sample.csv" variant="small">
                            Download sample format
                          </Link>
                        </Stack>
                        <Text as="p" variant="small" tone="subtle">
                          CSV file only
                        </Text>
                      </Stack>
                      <Callout tone="info">This will create multiple clones of the cart as per the number of addresses in the list.</Callout>
                    </>
                  ) : (
                    <NumberField
                      label="How many clones do you want ?"
                      isRequired
                      minValue={1}
                      maxValue={50}
                      value={count}
                      onChange={setCount}
                      autoFocus
                      UNSAFE_style={{ maxWidth: 240 }}
                    />
                  )}
                </Stack>
              </div>
            </Stack>
          </ModalDialogBody>
          <ModalDialogActions>
            <Button variant="secondary" onPress={close}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isDisabled={valid ? false : { reason: mode === 'upload' ? 'Choose an address list file' : 'Enter a number between 1 and 50' }}
              onPress={() => {
                onConfirm(mode === 'upload' ? { upload: true } : { count: count ?? 1 });
                close();
              }}
            >
              Confirm and clone cart
            </Button>
          </ModalDialogActions>
        </>
      )}
    </ModalDialog>
  );
}
