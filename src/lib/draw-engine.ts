import { GolfScore } from '@/types'

/**
 * Generate random winning numbers for the draw (5 unique numbers, 1-45)
 */
export function generateRandomNumbers(count: number = 5): number[] {
  const numbers = new Set<number>()
  while (numbers.size < count) {
    numbers.add(Math.floor(Math.random() * 45) + 1)
  }
  return Array.from(numbers).sort((a, b) => a - b)
}

/**
 * Generate algorithmic numbers based on score frequency
 * Uses weighted selection: least frequent scores have higher draw chance
 */
export function generateAlgorithmicNumbers(allScores: number[], count: number = 5): number[] {
  if (allScores.length === 0) return generateRandomNumbers(count)

  // Count frequency of each score
  const frequency: Record<number, number> = {}
  for (let i = 1; i <= 45; i++) frequency[i] = 0
  allScores.forEach(score => { frequency[score] = (frequency[score] || 0) + 1 })

  // Weight: least frequent = higher weight
  const maxFreq = Math.max(...Object.values(frequency)) + 1
  const weights: { score: number; weight: number }[] = Object.entries(frequency).map(
    ([score, freq]) => ({ score: parseInt(score), weight: maxFreq - freq })
  )

  const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0)
  const selected = new Set<number>()

  let attempts = 0
  while (selected.size < count && attempts < 1000) {
    const rand = Math.random() * totalWeight
    let cumulative = 0
    for (const w of weights) {
      cumulative += w.weight
      if (rand <= cumulative && !selected.has(w.score)) {
        selected.add(w.score)
        break
      }
    }
    attempts++
  }

  // Fill remaining with random if needed
  while (selected.size < count) {
    const n = Math.floor(Math.random() * 45) + 1
    selected.add(n)
  }

  return Array.from(selected).sort((a, b) => a - b)
}

/**
 * Count how many of a user's scores match the winning numbers
 */
export function countMatches(userScores: number[], winningNumbers: number[]): number {
  const winSet = new Set(winningNumbers)
  return userScores.filter(score => winSet.has(score)).length
}

/**
 * Determine match tier from match count
 */
export function getMatchTier(matches: number): 'match5' | 'match4' | 'match3' | null {
  if (matches === 5) return 'match5'
  if (matches === 4) return 'match4'
  if (matches >= 3) return 'match3'
  return null
}

/**
 * Calculate prize pool distribution
 */
export function calculatePrizePools(
  totalPool: number,
  rolloverAmount: number = 0
): { jackpot: number; match4: number; match3: number } {
  return {
    jackpot: totalPool * 0.4 + rolloverAmount,
    match4: totalPool * 0.35,
    match3: totalPool * 0.25,
  }
}

/**
 * Calculate individual prize per winner in a tier
 */
export function calculatePrizePerWinner(poolAmount: number, winnerCount: number): number {
  if (winnerCount === 0) return 0
  return Math.floor((poolAmount / winnerCount) * 100) / 100
}

/**
 * Calculate subscription prize pool contribution
 */
export function calculatePoolContribution(subscriptionAmount: number): number {
  // 30% of subscription goes to prize pool (after charity % is deducted)
  return subscriptionAmount * 0.30
}
