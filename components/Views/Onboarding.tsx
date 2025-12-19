import React, { useState } from 'react';

interface OnboardingProps {
  onComplete: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const nextStep = () => setStep(s => s + 1);

  if (step === 0) {
    return (
      <div className="h-screen w-full bg-black flex flex-col items-center justify-between p-8 relative overflow-hidden">
        {/* Abstract Background Element */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-gray-900 to-black opacity-50 z-0" />
        
        <div className="z-10 mt-20 flex flex-col items-center">
            <div className="flex items-center space-x-2 mb-8">
                <div className="w-8 h-8 bg-red-600 rounded-sm flex items-center justify-center">
                    <div className="w-0 h-0 border-t-[5px] border-t-transparent border-l-[8px] border-l-white border-b-[5px] border-b-transparent ml-1"></div>
                </div>
                <span className="text-2xl font-bold tracking-tight">Lookout</span>
            </div>
            
            <h1 className="text-center text-3xl font-light text-gray-200 mt-8">
                Welcome to <br/>
                <span className="font-bold text-white block mt-2 text-5xl">Lookout</span>
            </h1>

            <p className="text-center text-gray-400 mt-12 max-w-xs leading-relaxed">
                The next-generation, AI-driven news platform built from the power of the crowd, not human editors.
            </p>

             <p className="text-center text-xs text-gray-600 mt-4 uppercase tracking-widest">
                Discover unbiased, AI-driven news from around the globe
            </p>
        </div>

        <button 
            onClick={nextStep}
            className="z-10 w-full max-w-sm bg-gray-800 hover:bg-gray-700 text-white font-medium py-4 rounded-2xl transition-all active:scale-95"
        >
            Next
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-black flex flex-col items-center justify-between p-8">
         <div className="z-10 mt-20 flex flex-col items-center w-full">
            <div className="flex items-center space-x-2 mb-16">
                 <div className="w-6 h-6 bg-red-600 rounded-sm"></div>
                 <span className="text-xl font-bold tracking-tight">Lookout</span>
            </div>

            <div className="w-full max-w-xs space-y-8">
                <FeatureItem icon="ai" text="Curated by AI" />
                <FeatureItem icon="lock" text="No Sign in Required" />
                <FeatureItem icon="anon" text="Completely Anonymous" />
                <FeatureItem icon="time" text="Only 12 hours visible" />
            </div>
        </div>

        <div className="w-full flex flex-col gap-4 items-center">
             <div className="flex space-x-4 mb-4">
                {['🤩', '😂', '😘', '😴', '😒', '🤬', '🫣'].map(emoji => (
                    <span key={emoji} className="text-2xl grayscale hover:grayscale-0 transition-all cursor-default">{emoji}</span>
                ))}
             </div>
            <button 
                onClick={onComplete}
                className="w-full max-w-sm bg-gray-800 hover:bg-gray-700 text-white font-medium py-4 rounded-2xl transition-all active:scale-95"
            >
                Start
            </button>
        </div>
    </div>
  );
};

const FeatureItem: React.FC<{icon: string, text: string}> = ({ icon, text }) => (
    <div className="flex items-center space-x-4">
        <div className="w-6 flex justify-center text-white">
            {icon === 'ai' && <span className="text-xl">⚠️</span>} 
            {/* Using closest unicode match for style reference icons */}
            {icon === 'lock' && <span className="text-xl">🔓</span>}
            {icon === 'anon' && <span className="text-xl">👻</span>}
            {icon === 'time' && <span className="text-xl">🕓</span>}
        </div>
        <span className="text-lg text-gray-200 font-light">{text}</span>
    </div>
);

export default Onboarding;
