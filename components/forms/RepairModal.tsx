 "use client";

import { Modal } from "@/components/ui/Modal";
import { RepairForm } from "./RepairForm";

interface RepairModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RepairModal({ isOpen, onClose }: RepairModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Заявка на ремонт">
      <RepairForm />
    </Modal>
  );
}
