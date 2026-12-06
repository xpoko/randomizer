"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Shuffle, ArrowLeft, Crown, RefreshCw, BookOpen, X } from "lucide-react";
import {
	GODS,
	FACTIONS,
	FIRST_GAME_GODS,
	drawGods,
	placeGods,
	drawFaction,
	buildChecklist,
	parseSaved,
} from "./setup";
import type { God, PlayerCount, SavedState } from "./setup";

const STATE_KEY = "for-the-gods-state";
const PLAYERS_KEY = "for-the-gods-players";
const PLAYER_COUNTS: PlayerCount[] = [2, 3, 4];

const SWATCH: Record<string, string> = {
	orange: "bg-amber-700",
	blue: "bg-blue-900",
	magenta: "bg-fuchsia-800",
	green: "bg-green-700",
};

export default function ForTheGods() {
	const [playerCount, setPlayerCount] = useState<PlayerCount>(3);
	const [state, setState] = useState<SavedState | null>(null);
	const [isAnimating, setIsAnimating] = useState(false);
	const [selectedGod, setSelectedGod] = useState<God | null>(null);
	const drawTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	const cancelDraw = () => {
		if (drawTimer.current) clearTimeout(drawTimer.current);
		drawTimer.current = null;
		setIsAnimating(false);
	};

	// Cancel any pending draw on unmount
	useEffect(() => () => {
		if (drawTimer.current) clearTimeout(drawTimer.current);
	}, []);

	// Load saved state from localStorage on mount (never during render)
	useEffect(() => {
		try {
			const saved = parseSaved(localStorage.getItem(STATE_KEY));
			if (saved) {
				setState(saved);
				setPlayerCount(saved.playerCount);
				return;
			}
			localStorage.removeItem(STATE_KEY);
			const p = Number(localStorage.getItem(PLAYERS_KEY));
			if (p === 2 || p === 3 || p === 4) setPlayerCount(p);
		} catch {
			// Ignore storage errors
		}
	}, []);

	// Close modal on Escape key
	useEffect(() => {
		if (!selectedGod) return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setSelectedGod(null);
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [selectedGod]);

	const save = (next: SavedState) => {
		setState(next);
		try {
			localStorage.setItem(STATE_KEY, JSON.stringify(next));
		} catch {
			// Ignore storage errors
		}
	};

	const handlePlayerCount = (p: PlayerCount) => {
		if (p === playerCount) return;
		cancelDraw();
		setPlayerCount(p);
		setState(null);
		try {
			localStorage.removeItem(STATE_KEY);
			localStorage.setItem(PLAYERS_KEY, String(p));
		} catch {
			// Ignore storage errors
		}
	};

	const generate = (mode: SavedState["mode"]) => {
		if (drawTimer.current) clearTimeout(drawTimer.current);
		setIsAnimating(true);
		drawTimer.current = setTimeout(() => {
			drawTimer.current = null;
			save({
				playerCount,
				gods: mode === "random" ? drawGods(playerCount) : [...FIRST_GAME_GODS[playerCount]],
				firstPlayer: drawFaction([]),
				rejected: [],
				mode,
			});
			setIsAnimating(false);
		}, 300);
	};

	const handleReroll = () => {
		if (!state || state.rejected.length >= 3) return;
		const rejected = [...state.rejected, state.firstPlayer];
		save({ ...state, rejected, firstPlayer: drawFaction(rejected) });
	};

	const placed = state ? placeGods(state.gods) : [];
	const faction = state ? FACTIONS.find((f) => f.name === state.firstPlayer)! : null;
	const checklist = state ? buildChecklist(state.playerCount, state.gods) : [];

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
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
						For the Gods!
					</h1>
					<p className="text-center text-gray-600 dark:text-gray-400 mb-2">
						Setup Randomizer
					</p>

					{/* Controls */}
					<div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-700 rounded-xl p-6 mb-6">
						<div className="flex flex-col items-center gap-4">
							<div className="flex items-center gap-3">
								<span className="font-semibold text-gray-700 dark:text-gray-300">
									Players
								</span>
								<div className="flex gap-2" role="group" aria-label="Player count">
									{PLAYER_COUNTS.map((p) => (
										<button
											key={p}
											type="button"
											onClick={() => handlePlayerCount(p)}
											aria-pressed={playerCount === p}
											className={`w-12 py-2 rounded-lg font-semibold transition-all duration-200 ${
												playerCount === p
													? "bg-blue-500 text-white"
													: "text-gray-600 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-gray-600"
											}`}
										>
											{p}
										</button>
									))}
								</div>
							</div>
							<div className="flex flex-col md:flex-row items-center gap-4 justify-center">
								<button
									onClick={() => generate("random")}
									className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-3 px-8 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
								>
									<Shuffle className={`w-5 h-5 ${isAnimating ? "animate-spin" : ""}`} />
									Randomize
								</button>
								<button
									onClick={() => generate("first-game")}
									className="flex items-center gap-2 bg-white dark:bg-gray-600 border-2 border-blue-500 text-blue-600 dark:text-blue-300 font-bold py-3 px-8 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
								>
									<BookOpen className="w-5 h-5" />
									First game
								</button>
							</div>
						</div>
					</div>

					{state && faction ? (
						<div className="mb-8">
							{/* First player */}
							<div className="mb-6 flex flex-col items-center gap-2 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 border-2 border-blue-400 dark:border-blue-600 rounded-lg p-4 text-gray-800 dark:text-white shadow-sm animate-fade-in">
								<h3 className="text-lg font-semibold flex items-center gap-2">
									<Crown className="w-5 h-5 text-blue-600 dark:text-blue-400" />
									First player
								</h3>
								<div className="flex items-center gap-3">
									<span
										role="img"
										className={`w-6 h-6 rounded-full ${SWATCH[faction.colour]}`}
										aria-label={faction.colour}
									></span>
									<span className="text-2xl font-bold">{faction.name}</span>
									<span className="text-sm text-gray-600 dark:text-gray-400">
										({faction.symbol})
									</span>
								</div>
								<div className="flex items-center gap-3">
									<button
										type="button"
										onClick={handleReroll}
										disabled={state.rejected.length >= 3}
										className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
									>
										<RefreshCw className="w-4 h-4" />
										Reroll
									</button>
									<span className="text-sm text-gray-600 dark:text-gray-400">
										Not in play? Reroll.
									</span>
								</div>
							</div>

							{/* Gods */}
							<h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4 text-center">
								Gods
							</h2>
							{state.mode === "first-game" && (
								<p className="text-center mb-4">
									<span className="inline-block px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
										Recommended first game
									</span>
								</p>
							)}
							<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
								{placed.map((item, index) => (
									<button
										key={item.god.name}
										type="button"
										onClick={() => setSelectedGod(item.god)}
										className="flex flex-col items-center gap-1 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 border-2 border-blue-400 dark:border-blue-600 rounded-lg p-3 text-center text-gray-800 dark:text-white font-semibold shadow-sm cursor-pointer hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 animate-fade-in"
										style={{ animationDelay: `${index * 100}ms` }}
									>
										<span className="text-sm text-blue-600 dark:text-blue-400 font-bold">
											#{item.position}
										</span>
										<span className="w-12 h-12 rounded-full bg-blue-500 text-white text-2xl font-bold flex items-center justify-center">
											{item.letter}
										</span>
										<span className="text-sm text-gray-600 dark:text-gray-400">
											Gold {item.tokens[0]} &amp; {item.tokens[1]}
										</span>
										<span className="flex items-center gap-2 text-lg">
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img
												src={`/for-the-gods/gods/${item.god.name.toLowerCase()}.png`}
												alt=""
												width={40}
												height={40}
												className="w-[40px] h-[40px] shrink-0"
											/>
											{item.god.name}
										</span>
										<span className="text-sm font-normal">{item.god.summary}</span>
									</button>
								))}
							</div>

							{/* Checklist */}
							<h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-3 text-center">
								Setup checklist
							</h2>
							<ul className="list-disc pl-6 space-y-1 text-gray-700 dark:text-gray-300 max-w-2xl mx-auto">
								{checklist.map((line) => (
									<li key={line}>{line}</li>
								))}
							</ul>
						</div>
					) : (
						<div className="mb-8 text-center p-12 bg-gray-50 dark:bg-gray-700 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600">
							<Shuffle className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
							<p className="text-gray-500 dark:text-gray-400 text-lg">
								Click <strong>Randomize</strong> to set up your game!
							</p>
						</div>
					)}

					{/* All Gods */}
					<div className="mt-4 mb-8">
						<h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
							<span className="w-1 h-6 bg-blue-500 rounded"></span>
							All Gods ({GODS.length})
						</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
							{GODS.map((g) => (
								<button
									key={g.name}
									type="button"
									onClick={() => setSelectedGod(g)}
									className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-3 text-center text-gray-700 dark:text-gray-300 text-sm font-medium cursor-pointer transition-all duration-200 hover:border-gray-400 dark:hover:border-gray-500 hover:shadow-md hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
								>
									<span className="flex items-center justify-center gap-2">
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img
											src={`/for-the-gods/gods/${g.name.toLowerCase()}.png`}
											alt=""
											width={24}
											height={24}
											className="w-[24px] h-[24px] shrink-0"
										/>
										{g.name}
									</span>
								</button>
							))}
						</div>
					</div>
				</div>
			</div>

			{/* God Detail Modal */}
			{selectedGod && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
					onClick={() => setSelectedGod(null)}
					role="dialog"
					aria-modal="true"
					aria-labelledby="god-modal-title"
				>
					<div
						className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6"
						onClick={(e) => e.stopPropagation()}
					>
						<button
							type="button"
							onClick={() => setSelectedGod(null)}
							aria-label="Close"
							className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
						>
							<X className="w-6 h-6" />
						</button>
						<div className="flex items-center gap-2 mb-4 pr-8">
							<span className="w-1 h-7 bg-blue-500 rounded"></span>
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={`/for-the-gods/gods/${selectedGod.name.toLowerCase()}.png`}
								alt=""
								width={48}
								height={48}
								className="w-[48px] h-[48px] shrink-0"
							/>
							<h3
								id="god-modal-title"
								className="text-2xl font-bold text-gray-800 dark:text-white"
							>
								{selectedGod.name}
							</h3>
						</div>
						<p className="text-gray-600 dark:text-gray-300 leading-relaxed">
							{selectedGod.power}
						</p>
					</div>
				</div>
			)}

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
