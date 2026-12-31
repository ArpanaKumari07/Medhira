import { Trash2 } from "lucide-react";
import BaseModal from "./BaseModal";
import Button from "./Button";

/* Asks before something is deleted. */
const ConfirmDialog = ({ isOpen, onClose, onConfirm, loading, title, message, confirmText = "Delete" }) => (
  <BaseModal isOpen={isOpen} onClose={onClose} maxWidth="md" className="p-6">
    <span className="w-12 h-12 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center mb-4">
      <Trash2 size={22} />
    </span>
    <h2 className="text-lg font-bold text-ink">{title}</h2>
    <p className="text-sm text-neutral-400 mt-2 mb-6 leading-relaxed break-words">{message}</p>
    <div className="flex gap-3">
      <Button variant="secondary" onClick={onClose} disabled={loading} className="flex-1">
        Cancel
      </Button>
      <Button variant="danger" onClick={onConfirm} loading={loading} className="flex-1">
        {confirmText}
      </Button>
    </div>
  </BaseModal>
);

export default ConfirmDialog;
