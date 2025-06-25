
import React from 'react';
import { Shield, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface TrustScoreProps {
  score?: number;
  status: 'pending' | 'verified' | 'flagged';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const TrustScore: React.FC<TrustScoreProps> = ({ 
  score, 
  status, 
  size = 'md',
  showLabel = true 
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-400';
    if (score >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="text-green-400" />;
      case 'flagged':
        return <AlertTriangle className="text-red-400" />;
      case 'pending':
      default:
        return <Clock className="text-yellow-400" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'verified':
        return 'Verified';
      case 'flagged':
        return 'Flagged';
      case 'pending':
      default:
        return 'Analyzing...';
    }
  };

  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 24 : 20;

  return (
    <div className="flex items-center space-x-2">
      <div className="flex items-center space-x-1">
        {React.cloneElement(getStatusIcon(), { size: iconSize })}
        {score !== undefined && (
          <span className={`font-semibold ${getScoreColor(score)}`}>
            {(score * 100).toFixed(0)}%
          </span>
        )}
      </div>
      
      {showLabel && (
        <span className={`text-gray-300 ${
          size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
        }`}>
          {getStatusText()}
        </span>
      )}
    </div>
  );
};

export default TrustScore;
