import { FormEvent, useEffect, useState } from 'react';
import { MaintenanceRequest, RequestFormValues, RequestStatus } from '../types';

interface RequestFormProps {
  editingRequest: MaintenanceRequest | null;
  onSubmit: (values: RequestFormValues) => Promise<void>;
  onCancelEdit: () => void;
}

export function RequestForm({ editingRequest, onSubmit, onCancelEdit }: RequestFormProps) {
  const [title, setTitle] = useState('');
  const [room, setRoom] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<RequestStatus>('open');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingRequest) {
      setTitle(editingRequest.title);
      setRoom(editingRequest.room);
      setDescription(editingRequest.description);
      setStatus(editingRequest.status);
      setError(null);
    } else {
      setTitle('');
      setRoom('');
      setDescription('');
      setStatus('open');
      setError(null);
    }
  }, [editingRequest]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedRoom = room.trim();

    if (!trimmedTitle) {
      setError('Title is required');
      return;
    }
    if (!trimmedRoom) {
      setError('Room is required');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        room: trimmedRoom,
        description: description.trim(),
        ...(editingRequest ? { status } : {}),
      });
      if (!editingRequest) {
        setTitle('');
        setRoom('');
        setDescription('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      <h2>{editingRequest ? `Edit Request #${editingRequest.id}` : 'New Maintenance Request'}</h2>

      <div className="form-row">
        <label>
          Title *
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Broken ceiling light"
            maxLength={100}
          />
        </label>

        <label>
          Room *
          <input
            type="text"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="e.g., A-302"
            maxLength={30}
          />
        </label>
      </div>

      <label>
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional details about the issue..."
          rows={2}
          maxLength={500}
        />
      </label>

      {editingRequest && (
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)}>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </label>
      )}

      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : editingRequest ? 'Save Changes' : 'Submit Request'}
        </button>
        {editingRequest && (
          <button type="button" className="btn-secondary" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
