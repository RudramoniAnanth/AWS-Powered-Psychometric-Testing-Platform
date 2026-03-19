import React, { useMemo, useState } from 'react';
import { Heart, Clock, AlertCircle, CheckCircle } from 'lucide-react';

type Question = {
  id: number;
  text: string;
  options: string[];
  reverse?: boolean;
};

type AnswersMap = Record<number, number>;

type Props = {
  onComplete?: (score: number, answers: Record<number, number>) => void;
};

const MentalHealthAssessment: React.FC<Props> = ({ onComplete }) => {
  const [currentQuestion, setCurrentQuestion] = useState<number>(0);
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [isComplete, setIsComplete] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  const questions: Question[] = useMemo(
    () => [
      { id: 1, text: 'How often have you felt little interest or pleasure in doing things?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 2, text: 'How often have you felt down, depressed, or hopeless?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 3, text: 'How often have you had trouble falling or staying asleep, or sleeping too much?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 4, text: 'How often have you felt tired or had little energy?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 5, text: 'How often have you had poor appetite or overeaten?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 6, text: 'How often have you felt bad about yourself—that you are a failure or have let yourself or your family down?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 7, text: 'How often have you had trouble concentrating on things, such as reading the newspaper or watching television?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 8, text: 'How often have you moved or spoken so slowly that other people could have noticed, or been so fidgety or restless that you have been moving around a lot more than usual?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 9, text: 'How often have you had thoughts that you would be better off dead or of hurting yourself?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 10, text: 'How often have you felt nervous, anxious, or on edge?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 11, text: 'How often have you been unable to stop or control worrying?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 12, text: 'How often have you worried too much about different things?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 13, text: 'How often have you had trouble relaxing?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 14, text: 'How often have you been so restless that it is hard to sit still?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 15, text: 'How often have you become easily annoyed or irritable?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 16, text: 'How often have you felt afraid as if something awful might happen?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 17, text: 'How often have you found yourself avoiding social situations or gatherings?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 18, text: 'How often have you felt overwhelming stress that interferes with daily tasks?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 19, text: 'How often have you felt a sense of panic or sudden intense fear?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 20, text: 'How often have you experienced unexplained physical symptoms (e.g., headaches, stomach aches)?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 21, text: 'How often have you found it hard to make decisions?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 22, text: 'How often have you felt emotionally numb or detached from others?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 23, text: 'How often have you felt lonely, even when you are around people?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 24, text: 'How often have you used substances (alcohol, drugs) more than usual to cope with your feelings?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 25, text: 'How often have you felt overwhelmed by your responsibilities?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 26, text: 'How often have you neglected your hygiene or personal appearance?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 27, text: 'How often have you felt irritable or easily angered by minor things?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 28, text: 'How often have you found your mind racing with uncontrollable thoughts?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
      { id: 29, text: 'How often have you felt hopeful about the future?', options: ['Nearly every day', 'More than half the days', 'Several days', 'Not at all'], reverse: true },
      { id: 30, text: 'How often have you been able to enjoy your usual hobbies or interests?', options: ['Nearly every day', 'More than half the days', 'Several days', 'Not at all'], reverse: true },
    ],
    []
  );

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = { ...answers, [currentQuestion]: optionIndex };
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateScore();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateScore = () => {
    let totalScore = 0;
    for (const [key, optionIndex] of Object.entries(answers)) {
      const qIndex = Number(key);
      const q = questions[qIndex];
      if (!q) continue;
      if (q.reverse) {
        // Reverse scoring: option 0 -> 3, 1 -> 2, 2 -> 1, 3 -> 0
        totalScore += 3 - optionIndex;
      } else {
        totalScore += optionIndex;
      }
    }
    setScore(totalScore);
    setIsComplete(true);
    if (onComplete) onComplete(totalScore, answers);
  };

  const getInterpretation = (value: number) => {
    if (value <= 9) return { level: 'Minimal symptoms', color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200' };
    if (value <= 14) return { level: 'Mild symptoms', color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' };
    if (value <= 19) return { level: 'Moderate symptoms', color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-200' };
    if (value <= 27) return { level: 'Moderately severe symptoms', color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200' };
    return { level: 'Severe symptoms', color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200' };
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  if (isComplete) {
    const interpretation = getInterpretation(score);
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-2">Assessment Complete</h2>
              <p className="text-slate-600">Thank you for completing the mental health assessment</p>
            </div>

            <div className={`${interpretation.bgColor} ${interpretation.borderColor} border-2 rounded-xl p-6 mb-8`}>
              <div className="text-center">
                <p className="text-slate-600 mb-2">Your Total Score</p>
                <p className={`text-5xl font-bold ${interpretation.color} mb-4`}>{score}</p>
                <p className={`text-xl font-semibold ${interpretation.color}`}>{interpretation.level}</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 mb-8">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                Important Information
              </h3>
              <p className="text-slate-700 leading-relaxed mb-4">
                This assessment is a screening tool and not a diagnostic instrument. The results provide insight into your recent mental health but should not replace professional evaluation.
              </p>
              <p className="text-slate-700 leading-relaxed">
                If you're experiencing significant distress or if your score indicates moderate to severe symptoms, we strongly encourage you to speak with a mental health professional who can provide proper assessment and support.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl transition-colors duration-200"
              >
                Take Assessment Again
              </button>
              <button
                onClick={() => window.print()}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-4 rounded-xl transition-colors duration-200"
              >
                Print Results
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {currentQuestion === 0 && Object.keys(answers).length === 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 mb-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
                <Heart className="w-8 h-8 text-indigo-600" />
              </div>
              <h1 className="text-4xl font-bold text-slate-800 mb-4">Mental Health Assessment</h1>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                A comprehensive evaluation covering depression, anxiety, stress, and overall psychological well-being
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-slate-600 mb-8">
              <Clock className="w-5 h-5" />
              <span>Estimated time: 15 minutes</span>
            </div>

            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-8">
              <h3 className="font-semibold text-slate-800 mb-3">Before You Begin:</h3>
              <ul className="space-y-2 text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>Answer honestly based on how you've been feeling over the past two weeks</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>There are no right or wrong answers</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>Your responses are confidential and for your personal insight</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>This is a screening tool, not a diagnosis</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-white font-semibold">Question {currentQuestion + 1} of {questions.length}</span>
              <span className="text-white/90 text-sm">{Math.round(progress)}% Complete</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div
                className="bg-white h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          <div className="p-8 md:p-12">
            <h2 className="text-2xl font-semibold text-slate-800 mb-8 leading-relaxed">
              {questions[currentQuestion].text}
            </h2>

            <div className="space-y-3 mb-8">
              {questions[currentQuestion].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  className={`w-full text-left p-5 rounded-xl border-2 transition-all duration-200 ${
                    answers[currentQuestion] === index
                      ? 'border-indigo-600 bg-indigo-50 shadow-md'
                      : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      answers[currentQuestion] === index
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-slate-300'
                    }`}>
                      {answers[currentQuestion] === index && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                    <span className={`font-medium ${
                      answers[currentQuestion] === index ? 'text-indigo-700' : 'text-slate-700'
                    }`}>
                      {option}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
                className={`flex-1 py-4 rounded-xl font-semibold transition-all duration-200 ${
                  currentQuestion === 0
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                }`}
              >
                Previous
              </button>
              <button
                onClick={handleNext}
                disabled={answers[currentQuestion] === undefined}
                className={`flex-1 py-4 rounded-xl font-semibold transition-all duration-200 ${
                  answers[currentQuestion] === undefined
                    ? 'bg-indigo-300 text-white cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg hover:shadow-xl'
                }`}
              >
                {currentQuestion === questions.length - 1 ? 'Complete Assessment' : 'Next Question'}
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-6 text-slate-600 text-sm">
          <p>If you're in crisis, please contact emergency services or a crisis hotline immediately</p>
        </div>
      </div>
    </div>
  );
};

export default MentalHealthAssessment;


