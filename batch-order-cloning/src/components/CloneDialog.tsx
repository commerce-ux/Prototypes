import {
  Button,
  Callout,
  FileTrigger,
  ModalDialog,
  ModalDialogActions,
  ModalDialogBody,
  NumberField,
  Radio,
  RadioGroup,
  Stack,
  Text,
} from '@cimpress-ui/react';
import { IconDownload, IconUpload } from '@cimpress-ui/react/icons';
import { useEffect, useState } from 'react';
import { SAMPLE_CSV, UPLOAD_ADDRESSES, type Stage } from '../data';

interface Props {
  stage: Stage;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  quoteNumber: string;
  onConfirm: (opts: { count: number } | { upload: true }) => void;
}

function downloadSample() {
  const url = URL.createObjectURL(new Blob([SAMPLE_CSV], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'address-list-sample.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function CloneDialog({ stage, isOpen, onOpenChange, quoteNumber, onConfirm }: Props) {
  const [mode, setMode] = useState<'upload' | 'later'>(stage === 2 ? 'upload' : 'later');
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

  const quantityField = (
    <NumberField
      label="How many clones do you want?"
      isRequired
      minValue={1}
      maxValue={50}
      value={count}
      onChange={setCount}
      description="Each clone keeps the same items and customer as the original. Up to 50."
      autoFocus
    />
  );

  return (
    <ModalDialog title="Clone cart" isOpen={isOpen} onOpenChange={onOpenChange} size="medium">
      {({ close }) => (
        <>
          <ModalDialogBody>
            <Stack gap={16}>
              <Text as="p" variant="medium" tone="subtle">
                Cloning {quoteNumber}
              </Text>
              {stage === 1 ? (
                quantityField
              ) : (
                <>
                  <RadioGroup
                    label="How do you want to clone the cart?"
                    direction="horizontal"
                    value={mode}
                    onChange={(v) => setMode(v as 'upload' | 'later')}
                  >
                    <Radio value="upload">Upload address list</Radio>
                    <Radio value="later">I’ll add the addresses later</Radio>
                  </RadioGroup>
                  <div className="toolbar">
                    <Stack gap={12}>
                      <Text as="h3" variant="body-semibold">
                        {mode === 'upload' ? 'Upload address list' : 'Clone cart and add addresses later'}
                      </Text>
                      {mode === 'upload' ? (
                        <>
                          <Stack gap={8}>
                            <Text as="span" variant="medium-semibold">
                              Upload CSV or Excel file <Text as="span" tone="critical">*</Text>
                            </Text>
                            <Stack gap={12} direction="horizontal" align="center" justify="space-between">
                              <Stack gap={12} direction="horizontal" align="center">
                                <FileTrigger
                                  acceptedFileTypes={['.csv', '.xlsx', '.xls', 'text/csv']}
                                  onSelect={(files) => setFileName(files?.[0]?.name ?? null)}
                                >
                                  <Button variant="secondary" iconStart={<IconUpload />}>
                                    Choose file
                                  </Button>
                                </FileTrigger>
                                <Text as="span" variant="medium" tone={fileName ? 'base' : 'subtle'}>
                                  {fileName ?? 'No file selected'}
                                </Text>
                              </Stack>
                              <Button variant="tertiary" size="small" iconStart={<IconDownload />} onPress={downloadSample}>
                                Download sample format
                              </Button>
                            </Stack>
                            <Text as="p" variant="small" tone="subtle">
                              .csv, .xlsx or .xls · up to 500 rows · 2 MB max
                            </Text>
                          </Stack>
                          {fileName ? (
                            <Callout tone="success" title={`${UPLOAD_ADDRESSES.length} addresses found`}>
                              This will create {UPLOAD_ADDRESSES.length} clones of the cart, one per address. Each clone gets its shipping address
                              automatically.
                            </Callout>
                          ) : (
                            <Callout tone="info">This will create multiple clones of the cart as per the number of addresses in the list.</Callout>
                          )}
                        </>
                      ) : (
                        quantityField
                      )}
                    </Stack>
                  </div>
                </>
              )}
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
