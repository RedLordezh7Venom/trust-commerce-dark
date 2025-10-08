import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrustScore } from '../../types';

interface TrustScoreBadgeProps {
  score: number;
  factors?: TrustScore['factors'];
  indicators?: string[];
  size?: 'small' | 'medium' | 'large';
}

const getScoreColor = (score: number): string => {
  if (score >= 0.8) return '#22c55e'; // Green
  if (score >= 0.6) return '#f59e0b'; // Yellow
  return '#ef4444'; // Red
};

export default function TrustScoreBadge({
  score,
  factors,
  indicators,
  size = 'medium',
}: TrustScoreBadgeProps) {
  const [showDetails, setShowDetails] = useState(false);

  const sizeClasses: Record<typeof size, string> = {
    small: 'p-2 text-sm',
    medium: 'p-3 text-base',
    large: 'p-4 text-lg',
  };

  const containerClasses: Record<typeof size, string> = {
    small: 'w-32',
    medium: 'w-48',
    large: 'w-64',
  };

  const scoreColor = getScoreColor(score);

  return (
    <div className="relative inline-block">
      <motion.div
        whileHover={{ scale: 1.05 }}
        className={`flex items-center justify-center rounded-full bg-gray-800 ${sizeClasses[size]} ${containerClasses[size]}`}
        onClick={() => setShowDetails(!showDetails)}
      >
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-700 rounded-full h-2">
            <div
              className="bg-current h-2 rounded-full transition-all duration-300"
              style={{
                width: `${score * 100}%`,
                backgroundColor: scoreColor,
              }}
            />
          </div>
          <span className="text-white font-medium">{Math.round(score * 100)}%</span>
        </div>
      </motion.div>

      {showDetails && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute z-50 mt-2 w-80 bg-gray-800 rounded-lg shadow-lg border border-gray-700"
        >
          <div className="p-4">
            <h3 className="text-lg font-semibold text-white mb-4">Trust Score Breakdown</h3>
            
            {factors && (
              <div className="space-y-2 mb-4">
                {Object.entries(factors).map(([factor, value]: [string, number]) => (
                  <div key={factor} className="flex items-center justify-between">
                    <span className="text-gray-300">
                      {factor.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
                    </span>
                    <span className="text-white font-medium">{Math.round(value * 100)}%</span>
                  </div>
                ))}
              </div>
            )}

            {indicators?.length ? (
              <div>
                <h4 className="text-sm font-semibold text-gray-300 mb-2">Indicators:</h4>
                <ul className="space-y-1">
                  {indicators.map((indicator: string, index: number) => (
                    <li key={index} className="text-red-400 text-sm">
                      • {indicator}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </motion.div>
      )}
    </div>
  );
}
