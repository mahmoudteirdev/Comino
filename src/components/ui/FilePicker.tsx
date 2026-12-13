'use client';

/* Reusable accessible file-picker pill styled to match Camino's .input fields
   without native browser OS grey chrome. */

import styles from './FilePicker.module.css';

interface FilePickerProps {
  id: string;
  accept?: string;
  disabled?: boolean;
  uploading?: boolean;
  fileName?: string | null;
  placeholder?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function FilePicker({
  id,
  accept,
  disabled = false,
  uploading = false,
  fileName,
  placeholder = 'PDF or photo (optional)',
  onChange,
}: FilePickerProps) {
  return (
    <label htmlFor={id} className={`${styles.picker} ${disabled ? styles.disabled : ''}`}>
      <input
        id={id}
        type="file"
        accept={accept}
        onChange={onChange}
        disabled={disabled}
        className={styles.native}
      />
      <span className={styles.btn}>
        {uploading ? 'Uploading…' : fileName ? 'Change file' : 'Choose file'}
      </span>
      <span className={styles.name}>{fileName || placeholder}</span>
    </label>
  );
}
