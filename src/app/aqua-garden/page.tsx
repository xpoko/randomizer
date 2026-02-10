"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Shuffle, ArrowLeft, Fish, Minus, Plus } from "lucide-react";

type FishCategory =
	| "base game"
	| "outdoor"
	| "sea_jewelry"
	| "sea_king"
	| "promo"
	| "beach_combing"
	| "new_facility"
	| "sea_mimicry"
	| "seaside_cottage";

interface FishData {
	name: string;
	emoji: string;
	oxygen: number;
	cost: number;
	placementRestriction: string;
	scoringAndEffect: string;
	category: FishCategory;
}

const FISH_LIST: FishData[] = [
	// Base Game
	{
		name: "Flapjack Octopus",
		emoji: "🐙",
		oxygen: -2,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"1 VP for each fish‡ in the same tank",
		category: "base game",
	},
	{
		name: "Manta Ray",
		emoji: "🦈",
		oxygen: -3,
		cost: 4,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"1 VP per fish‡ of your most numerous type",
		category: "base game",
	},
	{
		name: "Remora",
		emoji: "🐟",
		oxygen: 0,
		cost: 2,
		placementRestriction: "Requires shark‡, limit 1",
		scoringAndEffect:
			"2 VP with shark or whale shark, 4 VP with both",
		category: "base game",
	},
	// Outdoor
	{
		name: "Jellyfish",
		emoji: "🪼",
		oxygen: -1,
		cost: 3,
		placementRestriction: "No limit",
		scoringAndEffect:
			"Use as any token when completing milestones",
		category: "outdoor",
	},
	// Sea Jewelry
	{
		name: "Clione",
		emoji: "🦑",
		oxygen: -1,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect: "1 VP for each completed milestone",
		category: "sea_jewelry",
	},
	{
		name: "Sea Otter",
		emoji: "🦦",
		oxygen: -2,
		cost: 3,
		placementRestriction: "Event tank, limit 1",
		scoringAndEffect: "+1 Event income, 2 VP at scoring",
		category: "sea_jewelry",
	},
	{
		name: "Scallop",
		emoji: "🐚",
		oxygen: -1,
		cost: 3,
		placementRestriction:
			"Event tank, with Sea Otter. May purchase with Sea Otter",
		scoringAndEffect: "+1 Event income, 1 VP at scoring",
		category: "sea_jewelry",
	},
	{
		name: "Coelacanth",
		emoji: "🐠",
		oxygen: -2,
		cost: 8,
		placementRestriction: "Limit 1",
		scoringAndEffect: "10 VP",
		category: "sea_jewelry",
	},
	// Sea King
	{
		name: "Blue Tang",
		emoji: "🐟",
		oxygen: -2,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect: "1 VP for each seaweed on your board",
		category: "sea_king",
	},
	{
		name: "Sea Urchin",
		emoji: "🦔",
		oxygen: 1,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect: "2 VP",
		category: "sea_king",
	},
	{
		name: "Oarfish",
		emoji: "🐍",
		oxygen: -3,
		cost: 4,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"9/6/3 VP for 1st / 2nd / 3rd place on standby",
		category: "sea_king",
	},
	{
		name: "Giant Squid",
		emoji: "🦑",
		oxygen: -5,
		cost: 5,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"1 VP for each seaweed or coral on your board",
		category: "sea_king",
	},
	// Promo
	{
		name: "Pufferfish",
		emoji: "🐡",
		oxygen: -1,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect: "1 VP for each coral on your board",
		category: "promo",
	},
	{
		name: "Sunfish",
		emoji: "🐟",
		oxygen: -3,
		cost: 4,
		placementRestriction: "Limit 1",
		scoringAndEffect: "2 VP for each 3 remaining funds",
		category: "promo",
	},
	{
		name: "Japanese Spider Crab",
		emoji: "🦀",
		oxygen: -1,
		cost: 2,
		placementRestriction: "Limit 1",
		scoringAndEffect: "1 VP for each advanced token",
		category: "promo",
	},
	// Beach Combing
	{
		name: "Octopus",
		emoji: "🐙",
		oxygen: -3,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect: "2 VP for each sea glass",
		category: "beach_combing",
	},
	{
		name: "Leatherback Sea Turtle",
		emoji: "🐢",
		oxygen: -3,
		cost: 5,
		placementRestriction: "Limit 1",
		scoringAndEffect: "2 VP for each sea turtle",
		category: "beach_combing",
	},
	{
		name: "Sea Anemone",
		emoji: "🪸",
		oxygen: -2,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect: "2 VP for each small fish in the same tank",
		category: "beach_combing",
	},
	{
		name: "Mimiika",
		emoji: "🦑",
		oxygen: -1,
		cost: 2,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"+1 When taking sea glass, 3 VP for 4+ sea glass",
		category: "beach_combing",
	},
	{
		name: "Sea Bunny",
		emoji: "🐰",
		oxygen: -1,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"+1 When taking garbage, 4 VP for 5+ garbage",
		category: "beach_combing",
	},
	{
		name: "Pufferfish₂",
		emoji: "🐡",
		oxygen: -2,
		cost: 0,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"-5 Immediate, 2 VP if 6+ funds, else -3 VP",
		category: "beach_combing",
	},
	// New Facility
	{
		name: "Nautilus",
		emoji: "🐚",
		oxygen: -2,
		cost: 2,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"When purchasing adv. fish, earn max 1/2 advertising",
		category: "new_facility",
	},
	{
		name: "Finless Porpoise",
		emoji: "🐬",
		oxygen: -3,
		cost: 4,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"1/3/6/10 VP for 3/4/5/6 regular fish types",
		category: "new_facility",
	},
	{
		name: "Longnose Hawkfish",
		emoji: "🐟",
		oxygen: -2,
		cost: 2,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"-3 When advertising, 3/5 VP for 4+/8+ funds",
		category: "new_facility",
	},
	// Sea Mimicry
	{
		name: "Moray Eel",
		emoji: "🐍",
		oxygen: -2,
		cost: 2,
		placementRestriction: "Limit 1",
		scoringAndEffect: "Seaweed cost 1, 2 VP",
		category: "sea_mimicry",
	},
	{
		name: "Butterfly Fish",
		emoji: "🦋",
		oxygen: -1,
		cost: 2,
		placementRestriction: "Limit 1",
		scoringAndEffect: "Coral cost 1, 2 VP",
		category: "sea_mimicry",
	},
	{
		name: "Pygmy Seahorse",
		emoji: "🐴",
		oxygen: -1,
		cost: 2,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"Acts as extra coral, 4 VP for 4+ coral",
		category: "sea_mimicry",
	},
	{
		name: "Leafy Seadragon",
		emoji: "🐉",
		oxygen: 2,
		cost: 4,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"Acts as extra seaweed, 1 VP for each seaweed",
		category: "sea_mimicry",
	},
	// Seaside Cottage
	{
		name: "Boxfish",
		emoji: "🐠",
		oxygen: -2,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect: "1 VP for each garbage",
		category: "seaside_cottage",
	},
	{
		name: "Hammerhead Shark",
		emoji: "🦈",
		oxygen: -2,
		cost: 3,
		placementRestriction: "Limit 1",
		scoringAndEffect: "1 VP for each garbage",
		category: "seaside_cottage",
	},
	{
		name: "Purple Nudibranch",
		emoji: "🐌",
		oxygen: -2,
		cost: 2,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"Each round, earn standby funds twice, 4 VP for 5+ funds",
		category: "seaside_cottage",
	},
	{
		name: "Hermit Crab",
		emoji: "🦀",
		oxygen: -1,
		cost: 4,
		placementRestriction: "Limit 1",
		scoringAndEffect:
			"3 VP for each Memories of the Sea set",
		category: "seaside_cottage",
	},
];

const CATEGORY_LABELS: Record<FishCategory, string> = {
	"base game": "Base Game",
	outdoor: "Outdoor",
	sea_jewelry: "Sea Jewelry",
	sea_king: "Sea King",
	promo: "Promo",
	beach_combing: "Beach Combing",
	new_facility: "New Facility",
	sea_mimicry: "Sea Mimicry",
	seaside_cottage: "Seaside Cottage",
};

const CATEGORY_COLORS: Record<
	FishCategory,
	{ bg: string; border: string; text: string; badge: string }
> = {
	"base game": {
		bg: "from-cyan-50 to-blue-50 dark:from-cyan-900/30 dark:to-blue-900/30",
		border: "border-cyan-400 dark:border-cyan-600",
		text: "text-cyan-700 dark:text-cyan-300",
		badge: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300",
	},
	outdoor: {
		bg: "from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30",
		border: "border-green-400 dark:border-green-600",
		text: "text-green-700 dark:text-green-300",
		badge: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
	},
	sea_jewelry: {
		bg: "from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30",
		border: "border-purple-400 dark:border-purple-600",
		text: "text-purple-700 dark:text-purple-300",
		badge: "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300",
	},
	sea_king: {
		bg: "from-amber-50 to-orange-50 dark:from-amber-900/30 dark:to-orange-900/30",
		border: "border-amber-400 dark:border-amber-600",
		text: "text-amber-700 dark:text-amber-300",
		badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300",
	},
	promo: {
		bg: "from-rose-50 to-red-50 dark:from-rose-900/30 dark:to-red-900/30",
		border: "border-rose-400 dark:border-rose-600",
		text: "text-rose-700 dark:text-rose-300",
		badge: "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300",
	},
	beach_combing: {
		bg: "from-orange-50 to-yellow-50 dark:from-orange-900/30 dark:to-yellow-900/30",
		border: "border-orange-400 dark:border-orange-600",
		text: "text-orange-700 dark:text-orange-300",
		badge: "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300",
	},
	new_facility: {
		bg: "from-teal-50 to-emerald-50 dark:from-teal-900/30 dark:to-emerald-900/30",
		border: "border-teal-400 dark:border-teal-600",
		text: "text-teal-700 dark:text-teal-300",
		badge: "bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300",
	},
	sea_mimicry: {
		bg: "from-indigo-50 to-violet-50 dark:from-indigo-900/30 dark:to-violet-900/30",
		border: "border-indigo-400 dark:border-indigo-600",
		text: "text-indigo-700 dark:text-indigo-300",
		badge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300",
	},
	seaside_cottage: {
		bg: "from-sky-50 to-blue-50 dark:from-sky-900/30 dark:to-blue-900/30",
		border: "border-sky-400 dark:border-sky-600",
		text: "text-sky-700 dark:text-sky-300",
		badge: "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300",
	},
};

const STORAGE_KEY = "aqua-garden-randomized";
const COUNT_KEY = "aqua-garden-count";

export default function AquaGardenRandomizer() {
	const [count, setCount] = useState(3);
	const [randomizedFish, setRandomizedFish] = useState<FishData[]>([]);
	const [isAnimating, setIsAnimating] = useState(false);

	// Load saved state from localStorage on mount
	useEffect(() => {
		try {
			const savedCount = localStorage.getItem(COUNT_KEY);
			if (savedCount) {
				setCount(Number(savedCount));
			}
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved) {
				setRandomizedFish(JSON.parse(saved));
			}
		} catch {
			// Ignore parse errors
		}
	}, []);

	const shuffleArray = <T,>(array: T[]): T[] => {
		const shuffled = [...array];
		for (let i = shuffled.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
		}
		return shuffled;
	};

	const handleRandomize = () => {
		setIsAnimating(true);
		const shuffled = shuffleArray(FISH_LIST);
		setTimeout(() => {
			const selected = shuffled.slice(0, count);
			setRandomizedFish(selected);
			localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
			setIsAnimating(false);
		}, 300);
	};

	const handleCountChange = (delta: number) => {
		setCount((prev) => {
			const next = Math.max(1, Math.min(FISH_LIST.length, prev + delta));
			localStorage.setItem(COUNT_KEY, String(next));
			return next;
		});
	};

	const hasResults = randomizedFish.length > 0;

	return (
		<div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 p-4">
			<div className="max-w-4xl mx-auto">
				<div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6">
					<Link
						href="/"
						className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 mb-4 transition-colors"
					>
						<ArrowLeft className="w-5 h-5" />
						Back to Home
					</Link>

					<h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2 text-center">
						🐠 Aqua Garden
					</h1>
					<p className="text-center text-gray-600 dark:text-gray-400 mb-2">
						Advanced Fish Randomizer
					</p>

					{/* Controls */}
					<div className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-gray-700 dark:to-gray-700 rounded-xl p-6 mb-6">
						<div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
							{/* Count selector */}
							<div className="flex items-center gap-3">
								<span className="text-gray-700 dark:text-gray-300 font-medium">
									Fish count:
								</span>
								<div className="flex items-center gap-1 bg-white dark:bg-gray-600 rounded-lg shadow-sm border border-gray-200 dark:border-gray-500">
									<button
										onClick={() => handleCountChange(-1)}
										disabled={count <= 1}
										className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500 rounded-l-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
									>
										<Minus className="w-4 h-4" />
									</button>
									<span className="w-10 text-center font-bold text-lg text-gray-800 dark:text-white">
										{count}
									</span>
									<button
										onClick={() => handleCountChange(1)}
										disabled={count >= FISH_LIST.length}
										className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500 rounded-r-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
									>
										<Plus className="w-4 h-4" />
									</button>
								</div>
							</div>

							<button
								onClick={handleRandomize}
								className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-3 px-8 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
							>
								<Shuffle
									className={`w-5 h-5 ${isAnimating ? "animate-spin" : ""}`}
								/>
								Randomize
							</button>
						</div>
					</div>

					{/* Randomized Results */}
					{hasResults && (
						<div className="mb-8">
							<h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-6 text-center">
								🎲 Randomized Selection ({randomizedFish.length})
							</h2>
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
								{randomizedFish.map((fish, index) => {
									const colors = CATEGORY_COLORS[fish.category];
									return (
										<div
											key={index}
											className={`flex flex-col gap-2 bg-gradient-to-br ${colors.bg} border-2 ${colors.border} rounded-xl p-4 shadow-sm animate-fade-in`}
											style={{
												animationDelay: `${index * 80}ms`,
											}}
										>
											{/* Header */}
											<div className="flex items-center justify-between">
												<span className="text-2xl">{fish.emoji}</span>
												<span
													className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors.badge}`}
												>
													{CATEGORY_LABELS[fish.category]}
												</span>
											</div>

											{/* Name */}
											<h3 className="text-lg font-bold text-gray-800 dark:text-white">
												{fish.name}
											</h3>

											{/* Stats */}
											<div className="flex gap-2">
												<span
													className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md ${
														fish.oxygen > 0
															? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
															: fish.oxygen === 0
															? "bg-gray-100 text-gray-700 dark:bg-gray-600 dark:text-gray-300"
															: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
													}`}
												>
													O₂ {fish.oxygen > 0 ? "+" : ""}
													{fish.oxygen}
												</span>
												<span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300">
													💰 {fish.cost}
												</span>
											</div>

											{/* Placement */}
											<p className="text-xs text-gray-500 dark:text-gray-400">
												<span className="font-semibold">Placement:</span>{" "}
												{fish.placementRestriction}
											</p>

											{/* Scoring */}
											<p className="text-sm text-gray-700 dark:text-gray-200">
												<span className="font-semibold">Scoring:</span>{" "}
												{fish.scoringAndEffect}
											</p>
										</div>
									);
								})}
							</div>
						</div>
					)}

					{!hasResults && (
						<div className="mb-8 text-center p-12 bg-gray-50 dark:bg-gray-700 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600">
							<Fish className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
							<p className="text-gray-500 dark:text-gray-400 text-lg">
								Click the <strong>Randomize</strong> button to pick your
								advanced fish!
							</p>
						</div>
					)}

					{/* All Fish Reference */}
					<div className="mt-4 mb-4">
						<h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
							<span className="w-1 h-6 bg-cyan-500 rounded"></span>
							All Advanced Fish ({FISH_LIST.length})
						</h2>

						{(
							Object.keys(CATEGORY_LABELS) as FishCategory[]
						).map((category) => {
							const fishInCategory = FISH_LIST.filter(
								(f) => f.category === category
							);
							if (fishInCategory.length === 0) return null;
							const colors = CATEGORY_COLORS[category];
							return (
								<div key={category} className="mb-4">
									<h3
										className={`text-sm font-bold uppercase tracking-wider mb-2 ${colors.text}`}
									>
										{CATEGORY_LABELS[category]} ({fishInCategory.length})
									</h3>
									<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-3">
										{fishInCategory.map((fish, index) => (
											<div
												key={index}
												className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm"
											>
												<span>{fish.emoji}</span>
												<span className="font-medium text-gray-700 dark:text-gray-300">
													{fish.name}
												</span>
												<span className="ml-auto flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
													<span
														className={
															fish.oxygen > 0
																? "text-green-600"
																: fish.oxygen === 0
																? "text-gray-500"
																: "text-red-500"
														}
													>
														O₂{fish.oxygen > 0 ? "+" : ""}
														{fish.oxygen}
													</span>
													<span className="text-yellow-600">
														💰{fish.cost}
													</span>
												</span>
											</div>
										))}
									</div>
								</div>
							);
						})}
					</div>
				</div>
			</div>

			<style jsx>{`
				@keyframes fade-in {
					from {
						opacity: 0;
						transform: translateY(-10px);
					}
					to {
						opacity: 1;
						transform: translateY(0);
					}
				}
				.animate-fade-in {
					animation: fade-in 0.3s ease-out forwards;
					opacity: 0;
				}
			`}</style>
		</div>
	);
}
