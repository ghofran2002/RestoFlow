import { useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { usersApi } from '../api/users';
import Button from './ui/Button';
import Input from './ui/Input';
import Modal from './ui/Modal';

const ResetPasswordModal = ({ user, onClose, onSuccess }) => {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (password !== confirmation) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await usersApi.resetPassword(user._id, password);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de réinitialiser le mot de passe.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={`Réinitialiser le mot de passe de ${user.name}`}>
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
        <p className="text-sm text-ink-500">
          Compte concerné : <strong>{user.email}</strong>
        </p>
        <Input
          label="Nouveau mot de passe"
          type="password"
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          autoComplete="new-password"
          icon={LockKeyhole}
        />
        <Input
          label="Confirmer le mot de passe"
          type="password"
          minLength={6}
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          required
          autoComplete="new-password"
          icon={LockKeyhole}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
          <Button type="submit" loading={loading}>Réinitialiser</Button>
        </div>
      </form>
    </Modal>
  );
};

export default ResetPasswordModal;
