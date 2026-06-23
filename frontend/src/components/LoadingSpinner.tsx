import { motion } from 'framer-motion';

export default function LoadingSpinner({ message = 'Loading climate data...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 rounded-full border-2 border-primary/20 border-t-primary" />
      <p className="text-slate-400 text-sm">{message}</p>
    </div>
  );
}
