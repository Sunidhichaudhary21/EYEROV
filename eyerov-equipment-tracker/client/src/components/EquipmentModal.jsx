import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ImagePlus, Link2, Trash2, Upload, X } from 'lucide-react';
import {
  EQUIPMENT_STATUSES,
  SUGGESTED_EQUIPMENT_TYPES,
} from '../utils/constants';
import { isValidImageUrl, resizeImageToDataUrl } from '../utils/imageUtils';
import { getErrorMessage, validateEquipmentForm } from '../utils/validation';

const INITIAL_FORM = {
  name: '',
  type: '',
  status: 'Available',
  imageUrl: '',
};

export const EquipmentModal = ({
  isOpen,
  mode = 'create', // 'create' | 'edit'
  initialData = null,
  existingTypes = [],
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'url'
  const [processingImage, setProcessingImage] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const isEdit = mode === 'edit';

  useEffect(() => {
    if (!isOpen) return;
    if (isEdit && initialData) {
      const existingImg = initialData.imageUrl || '';
      setForm({
        name: initialData.name || '',
        type: initialData.type || '',
        status: initialData.status || 'Available',
        imageUrl: existingImg,
      });
      setImageMode(
        existingImg && !existingImg.startsWith('data:') ? 'url' : 'upload'
      );
    } else {
      setForm(INITIAL_FORM);
      setImageMode('upload');
    }
    setErrors({});
    setServerError('');
    setPreviewFailed(false);
  }, [isOpen, isEdit, initialData]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const typeSuggestions = Array.from(
    new Set([...SUGGESTED_EQUIPMENT_TYPES, ...existingTypes])
  ).sort((a, b) => a.localeCompare(b));

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'imageUrl') setPreviewFailed(false);
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setProcessingImage(true);
    setErrors((prev) => ({ ...prev, imageUrl: '' }));
    setPreviewFailed(false);

    try {
      const dataUrl = await resizeImageToDataUrl(file);
      handleChange('imageUrl', dataUrl);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        imageUrl: err.message || 'Could not process image file.',
      }));
    } finally {
      setProcessingImage(false);
    }
  };

  const handleRemoveImage = () => {
    handleChange('imageUrl', '');
    setPreviewFailed(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateEquipmentForm(form);
    if (form.imageUrl.trim() && !isValidImageUrl(form.imageUrl)) {
      validationErrors.imageUrl =
        'Enter a valid http/https image URL or upload an image file.';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      await onSubmit({
        name: form.name.trim(),
        type: form.type.trim(),
        status: form.status,
        imageUrl: form.imageUrl.trim(),
      });
      onClose();
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors && typeof apiErrors === 'object') {
        setErrors(apiErrors);
      }
      setServerError(getErrorMessage(err, 'Could not save equipment record.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="equipment-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="animate-scale-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-blue-100 bg-white shadow-[0_24px_60px_-20px_rgba(30,64,175,0.28)]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-blue-100/70 bg-white px-6 py-4">
          <div>
            <h2
              id="equipment-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEdit ? 'Edit Equipment' : 'Add Equipment'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEdit
                ? 'Changes sync instantly across all connected dashboards.'
                : 'Register a new unit in the live MongoDB inventory.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {serverError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Equipment Image Picker */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">
                Equipment Image{' '}
                <span className="text-xs font-normal text-slate-400">
                  (Optional)
                </span>
              </label>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => setImageMode('upload')}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                    imageMode === 'upload'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Upload className="h-3 w-3" />
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                    imageMode === 'url'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Link2 className="h-3 w-3" />
                  URL
                </button>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-3.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3">
              {/* Thumbnail Preview */}
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                {form.imageUrl && !previewFailed ? (
                  <img
                    src={form.imageUrl}
                    alt="Equipment preview"
                    onError={() => setPreviewFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImagePlus className="h-6 w-6 text-slate-300" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                {imageMode === 'upload' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleFileSelected}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={processingImage || submitting}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-50"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {processingImage
                        ? 'Processing...'
                        : form.imageUrl
                        ? 'Replace Image'
                        : 'Choose Image'}
                    </button>
                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                    <p className="w-full text-[11px] text-slate-400">
                      PNG, JPG, WebP or GIF · Auto-resized for fast real-time sync
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={
                          form.imageUrl.startsWith('data:') ? '' : form.imageUrl
                        }
                        onChange={(e) => handleChange('imageUrl', e.target.value)}
                        placeholder="https://example.com/rov-image.jpg"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                      />
                      {form.imageUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="shrink-0 rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                          title="Remove image"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Paste a direct https:// image URL
                    </p>
                  </div>
                )}
              </div>
            </div>

            {errors.imageUrl && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.imageUrl}
              </p>
            )}
            {previewFailed && form.imageUrl && (
              <p className="mt-1.5 text-xs text-amber-600">
                Could not load preview from this URL. Check that it points directly to an image.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="equipment-name"
              className="block text-sm font-medium text-slate-700"
            >
              Equipment Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="equipment-name"
              type="text"
              autoFocus
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g. EyeROV TUNA #03"
              maxLength={100}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 ${
                errors.name
                  ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                  : 'border-slate-200 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="equipment-type"
              className="block text-sm font-medium text-slate-700"
            >
              Equipment Type <span className="text-rose-500">*</span>
            </label>
            <input
              id="equipment-type"
              type="text"
              list="equipment-type-suggestions"
              value={form.type}
              onChange={(e) => handleChange('type', e.target.value)}
              placeholder="e.g. ROV, Sonar, Camera, Sensor"
              maxLength={60}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 ${
                errors.type
                  ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                  : 'border-slate-200 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
            <datalist id="equipment-type-suggestions">
              {typeSuggestions.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            {errors.type && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.type}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="equipment-status"
              className="block text-sm font-medium text-slate-700"
            >
              Equipment Status <span className="text-rose-500">*</span>
            </label>
            <select
              id="equipment-status"
              value={form.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition ${
                errors.status
                  ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                  : 'border-slate-200 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }`}
            >
              {EQUIPMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {errors.status && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.status}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-blue-100/70 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="w-full rounded-xl border border-blue-100 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-[#EEF4FE] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || processingImage}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1146A6] to-[#1A58C9] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-800/20 transition hover:from-[#0E3B8D] hover:to-[#154BB0] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {submitting
                ? 'Saving...'
                : isEdit
                ? 'Update Equipment'
                : 'Save Equipment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
