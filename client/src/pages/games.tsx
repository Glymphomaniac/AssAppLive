import { motion } from "framer-motion";
import { useState } from "react";
import { Link } from "wouter";
import { Gamepad2, Zap, Heart, Brain, Trophy, Star, ArrowLeft, Flame, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type GameType = "quick_match" | "hot_streak" | "vibe_check" | null;

interface GameCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  onClick: () => void;
}

function GameCard({ title, description, icon, color, onClick }: GameCardProps) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Card 
        className={cn(
          "cursor-pointer border-2 transition-all hover:shadow-lg",
          `border-${color}/30 hover:border-${color}/60 bg-gradient-to-br from-${color}/10 to-black`
        )}
        onClick={onClick}
        data-testid={`card-game-${title.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <CardHeader className="pb-2">
          <div className={`w-14 h-14 rounded-xl bg-${color}/20 flex items-center justify-center mb-2`}>
            {icon}
          </div>
          <h3 className="text-xl font-display font-bold text-white">{title}</h3>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400 text-sm">{description}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function QuickMatchGame({ onClose }: { onClose: () => void }) {
  const [cards, setCards] = useState(() => {
    const icons = ["🔥", "💜", "⭐", "💎", "🌙", "⚡"];
    const pairs = [...icons, ...icons];
    return pairs.sort(() => Math.random() - 0.5).map((icon, i) => ({
      id: i,
      icon,
      flipped: false,
      matched: false,
    }));
  });
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);

  const handleCardClick = (id: number) => {
    if (flippedCards.length === 2) return;
    if (cards[id].flipped || cards[id].matched) return;

    const newCards = [...cards];
    newCards[id].flipped = true;
    setCards(newCards);

    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      if (cards[first].icon === cards[second].icon) {
        setTimeout(() => {
          const matchedCards = [...cards];
          matchedCards[first].matched = true;
          matchedCards[second].matched = true;
          setCards(matchedCards);
          setMatches(m => m + 1);
          setFlippedCards([]);
        }, 300);
      } else {
        setTimeout(() => {
          const resetCards = [...cards];
          resetCards[first].flipped = false;
          resetCards[second].flipped = false;
          setCards(resetCards);
          setFlippedCards([]);
        }, 800);
      }
    }
  };

  const score = matches === 6 ? Math.max(100 - (moves - 6) * 5, 10) : 0;

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-card border border-white/10 rounded-2xl p-6 max-w-md w-full"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-display font-bold text-white">Quick Match</h2>
          <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-game">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex justify-between mb-4 text-sm">
          <span className="text-gray-400">Moves: <span className="text-white font-bold">{moves}</span></span>
          <span className="text-gray-400">Matches: <span className="text-primary font-bold">{matches}/6</span></span>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-6">
          {cards.map((card) => (
            <motion.button
              key={card.id}
              className={cn(
                "aspect-square rounded-lg text-2xl flex items-center justify-center transition-all",
                card.flipped || card.matched
                  ? "bg-primary/20 border-2 border-primary"
                  : "bg-white/5 border-2 border-white/10 hover:border-white/30"
              )}
              onClick={() => handleCardClick(card.id)}
              whileTap={{ scale: 0.95 }}
              data-testid={`card-match-${card.id}`}
            >
              {(card.flipped || card.matched) ? card.icon : "?"}
            </motion.button>
          ))}
        </div>

        {matches === 6 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center p-4 bg-primary/20 rounded-xl border border-primary/30"
          >
            <Trophy className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
            <p className="text-xl font-display font-bold text-white">You Won!</p>
            <p className="text-primary text-2xl font-bold">{score} Points</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

function HotStreakGame({ onClose }: { onClose: () => void }) {
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentProfile, setCurrentProfile] = useState({
    name: "Alex",
    age: 25,
    emoji: "🔥",
  });

  const profiles = [
    { name: "Alex", age: 25, emoji: "🔥" },
    { name: "Jordan", age: 28, emoji: "💜" },
    { name: "Casey", age: 23, emoji: "⭐" },
    { name: "Morgan", age: 27, emoji: "💎" },
    { name: "Riley", age: 24, emoji: "🌙" },
    { name: "Taylor", age: 26, emoji: "⚡" },
  ];

  const startGame = () => {
    setGameStarted(true);
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setGameOver(false);
    
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timer);
          setGameOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const handleVote = (isFire: boolean) => {
    if (gameOver) return;
    
    const points = 10 + streak * 2;
    setScore(s => s + points);
    setStreak(s => s + 1);
    setCurrentProfile(profiles[Math.floor(Math.random() * profiles.length)]);
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-card border border-white/10 rounded-2xl p-6 max-w-md w-full"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-display font-bold text-white">Hot Streak</h2>
          <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-game">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {!gameStarted ? (
          <div className="text-center py-8">
            <Zap className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <p className="text-gray-400 mb-6">Vote as fast as you can! Build your streak for bonus points.</p>
            <Button onClick={startGame} className="bg-primary hover:bg-primary/80" data-testid="button-start-game">
              Start Game
            </Button>
          </div>
        ) : gameOver ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-8"
          >
            <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <p className="text-xl font-display font-bold text-white mb-2">Time's Up!</p>
            <p className="text-3xl font-bold text-primary mb-2">{score} Points</p>
            <p className="text-gray-400 mb-6">Best Streak: {streak}</p>
            <Button onClick={startGame} className="bg-primary hover:bg-primary/80" data-testid="button-play-again">
              Play Again
            </Button>
          </motion.div>
        ) : (
          <>
            <div className="flex justify-between mb-4 text-sm">
              <span className="text-gray-400">Time: <span className="text-white font-bold">{timeLeft}s</span></span>
              <span className="text-gray-400">Streak: <span className="text-yellow-400 font-bold">{streak}🔥</span></span>
              <span className="text-gray-400">Score: <span className="text-primary font-bold">{score}</span></span>
            </div>

            <div className="bg-white/5 rounded-xl p-6 mb-6 text-center">
              <div className="text-6xl mb-4">{currentProfile.emoji}</div>
              <p className="text-xl font-display font-bold text-white">{currentProfile.name}, {currentProfile.age}</p>
            </div>

            <div className="flex gap-4">
              <Button 
                onClick={() => handleVote(false)}
                className="flex-1 h-14 bg-blue-500/20 hover:bg-blue-500/40 border border-blue-500/30 text-blue-400"
                data-testid="button-vote-ice"
              >
                <span className="text-2xl">❄️</span>
              </Button>
              <Button 
                onClick={() => handleVote(true)}
                className="flex-1 h-14 bg-orange-500/20 hover:bg-orange-500/40 border border-orange-500/30 text-orange-400"
                data-testid="button-vote-fire"
              >
                <span className="text-2xl">🔥</span>
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

function VibeCheckGame({ onClose }: { onClose: () => void }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const questions = [
    {
      question: "Friday night vibes?",
      options: ["Club all night 🎉", "Cozy date night 🕯️", "Adventure time 🏔️", "Netflix & chill 📺"],
    },
    {
      question: "Your love language?",
      options: ["Words of affirmation 💬", "Quality time ⏰", "Physical touch 🤗", "Gifts & surprises 🎁"],
    },
    {
      question: "Ideal first date?",
      options: ["Fancy dinner 🍷", "Coffee & talk ☕", "Active adventure 🎿", "Creative activity 🎨"],
    },
    {
      question: "Morning person?",
      options: ["Early bird 🌅", "Night owl 🦉", "Depends on the day 🤷", "What is morning? 😴"],
    },
  ];

  const vibes = ["Fire Soul 🔥", "Chill Vibes ❄️", "Wild Card 🃏", "Romantic Heart 💜"];

  const handleAnswer = (answer: string) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (questionIndex < questions.length - 1) {
      setQuestionIndex(i => i + 1);
    } else {
      setResult(vibes[Math.floor(Math.random() * vibes.length)]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-card border border-white/10 rounded-2xl p-6 max-w-md w-full"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-display font-bold text-white">Vibe Check</h2>
          <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-game">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {result ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-8"
          >
            <Star className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <p className="text-gray-400 mb-2">Your vibe is...</p>
            <p className="text-3xl font-display font-bold text-white mb-6">{result}</p>
            <p className="text-sm text-gray-400 mb-4">+50 Points earned!</p>
            <Button onClick={onClose} className="bg-primary hover:bg-primary/80" data-testid="button-done">
              Done
            </Button>
          </motion.div>
        ) : (
          <>
            <div className="flex gap-1 mb-6">
              {questions.map((_, i) => (
                <div 
                  key={i}
                  className={cn(
                    "flex-1 h-1 rounded-full transition-all",
                    i <= questionIndex ? "bg-primary" : "bg-white/10"
                  )}
                />
              ))}
            </div>

            <p className="text-xl font-display font-bold text-white text-center mb-6">
              {questions[questionIndex].question}
            </p>

            <div className="space-y-3">
              {questions[questionIndex].options.map((option, i) => (
                <motion.button
                  key={option}
                  className="w-full p-4 text-left bg-white/5 hover:bg-white/10 border border-white/10 hover:border-primary/50 rounded-xl transition-all text-white"
                  onClick={() => handleAnswer(option)}
                  whileTap={{ scale: 0.98 }}
                  data-testid={`button-option-${i}`}
                >
                  {option}
                </motion.button>
              ))}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

export default function Games() {
  const [activeGame, setActiveGame] = useState<GameType>(null);

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-20 bg-black/80 backdrop-blur-lg border-b border-white/5 p-4">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <Link href="/radar">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-display font-bold">Arcade</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <Gamepad2 className="w-12 h-12 text-primary mx-auto mb-3" />
          <h2 className="text-2xl font-display font-bold mb-2">Play & Earn</h2>
          <p className="text-gray-400">Win games to boost your profile visibility</p>
        </motion.div>

        <div className="grid gap-4">
          <GameCard
            title="Quick Match"
            description="Match pairs to test your memory. Fewer moves = more points!"
            icon={<Brain className="w-7 h-7 text-purple-400" />}
            color="purple"
            onClick={() => setActiveGame("quick_match")}
          />
          <GameCard
            title="Hot Streak"
            description="Vote fast to build combos. 30 seconds on the clock!"
            icon={<Flame className="w-7 h-7 text-orange-400" />}
            color="orange"
            onClick={() => setActiveGame("hot_streak")}
          />
          <GameCard
            title="Vibe Check"
            description="Quick personality quiz. Earn badges for your profile!"
            icon={<Heart className="w-7 h-7 text-pink-400" />}
            color="pink"
            onClick={() => setActiveGame("vibe_check")}
          />
        </div>
      </main>

      {activeGame === "quick_match" && <QuickMatchGame onClose={() => setActiveGame(null)} />}
      {activeGame === "hot_streak" && <HotStreakGame onClose={() => setActiveGame(null)} />}
      {activeGame === "vibe_check" && <VibeCheckGame onClose={() => setActiveGame(null)} />}
    </div>
  );
}
