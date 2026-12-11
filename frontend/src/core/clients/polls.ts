import { createClient } from './supabase'

export interface PollOption {
  text: string
  votes_count: number
}

export interface CommunityPoll {
  id: string
  author_id: string
  author_name?: string
  title: string
  options: PollOption[]
  is_closed: boolean
  created_at: string
  total_votes: number
  user_voted_option?: number | null
}

export const SEED_POLLS: CommunityPoll[] = [
  {
    id: "poll-seasonal-01",
    author_id: "usr-admin-01",
    author_name: "AniVerse Staff",
    title: "Which Fall Anime are you most excited to watch this season?",
    options: [
      { text: "Chainsaw Man: Reze Arc", votes_count: 342 },
      { text: "Jujutsu Kaisen: Culling Game", votes_count: 512 },
      { text: "Bleach: Thousand-Year Blood War Part 3", votes_count: 289 },
      { text: "Frieren: Beyond Journey's End S2", votes_count: 420 },
    ],
    is_closed: false,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    total_votes: 1563,
    user_voted_option: null,
  },
  {
    id: "poll-protag-02",
    author_id: "usr-admin-01",
    author_name: "Community Council",
    title: "Greatest Psychological Protagonist of All Time?",
    options: [
      { text: "Lelouch vi Britannia (Code Geass)", votes_count: 681 },
      { text: "Light Yagami (Death Note)", votes_count: 590 },
      { text: "Ken Kaneki (Tokyo Ghoul)", votes_count: 314 },
      { text: "Shinji Ikari (Evangelion)", votes_count: 245 },
    ],
    is_closed: false,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    total_votes: 1830,
    user_voted_option: null,
  },
]

// In-memory votes tracker for offline/mock sessions
const inMemoryPolls: CommunityPoll[] = JSON.parse(JSON.stringify(SEED_POLLS))
const inMemoryUserVotes: Record<string, Record<string, number>> = {} // pollId -> { userId -> optionIndex }

export async function getActivePolls(userId?: string): Promise<CommunityPoll[]> {
  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('community_polls')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data && data.length > 0) {
      // Fetch user votes if userId provided
      let userVotesMap: Record<string, number> = {}
      if (userId) {
        const { data: votes } = await supabase
          .from('poll_votes')
          .select('poll_id, option_index')
          .eq('user_id', userId)

        if (votes) {
          userVotesMap = votes.reduce((acc: Record<string, number>, v: { poll_id: string; option_index: number }) => {
            acc[v.poll_id] = v.option_index
            return acc
          }, {} as Record<string, number>)
        }
      }

      return data.map((poll: any) => {
        const rawOptions = Array.isArray(poll.options) ? poll.options : []
        const options: PollOption[] = rawOptions.map((opt: any) => ({
          text: typeof opt === 'string' ? opt : opt.text,
          votes_count: opt.votes_count || 0,
        }))
        const total = options.reduce((sum, o) => sum + o.votes_count, 0)
        return {
          id: poll.id,
          author_id: poll.author_id,
          title: poll.title,
          options,
          is_closed: poll.is_closed || false,
          created_at: poll.created_at,
          total_votes: total,
          user_voted_option: userId ? userVotesMap[poll.id] ?? null : null,
        }
      })
    }
  } catch {
    // Supabase fallback
  }

  // Fallback to in-memory state
  return inMemoryPolls.map((poll) => {
    const userVote = userId && inMemoryUserVotes[poll.id] ? inMemoryUserVotes[poll.id][userId] : null
    return {
      ...poll,
      user_voted_option: userVote ?? poll.user_voted_option,
    }
  })
}

export async function votePoll(params: {
  pollId: string
  optionIndex: number
  userId: string
}): Promise<{ success: boolean; poll: CommunityPoll; error?: string }> {
  // Update in-memory state
  const poll = inMemoryPolls.find((p) => p.id === params.pollId)
  if (!poll) {
    return { success: false, poll: inMemoryPolls[0], error: "Poll not found" }
  }

  if (params.optionIndex < 0 || params.optionIndex >= poll.options.length) {
    return { success: false, poll, error: "Invalid option index" }
  }

  // Prevent double voting in memory
  if (!inMemoryUserVotes[params.pollId]) {
    inMemoryUserVotes[params.pollId] = {}
  }

  const existingVote = inMemoryUserVotes[params.pollId][params.userId]
  if (existingVote !== undefined) {
    // If voting for same option, no-op
    if (existingVote === params.optionIndex) {
      return { success: true, poll: { ...poll, user_voted_option: existingVote } }
    }
    // Decrement previous option
    poll.options[existingVote].votes_count = Math.max(0, poll.options[existingVote].votes_count - 1)
  }

  // Increment selected option
  poll.options[params.optionIndex].votes_count += 1
  inMemoryUserVotes[params.pollId][params.userId] = params.optionIndex
  poll.total_votes = poll.options.reduce((sum, o) => sum + o.votes_count, 0)
  poll.user_voted_option = params.optionIndex

  // Attempt database sync
  try {
    const supabase = createClient()
    await supabase.from('poll_votes').upsert({
      poll_id: params.pollId,
      user_id: params.userId,
      option_index: params.optionIndex,
    })
  } catch {
    // Supabase fallback
  }

  return { success: true, poll }
}

export async function createPoll(params: {
  authorId: string
  title: string
  options: string[]
}): Promise<CommunityPoll> {
  const pollOptions: PollOption[] = params.options.map((opt) => ({
    text: opt.trim(),
    votes_count: 0,
  }))

  const newPoll: CommunityPoll = {
    id: `poll-${Date.now().toString(36)}`,
    author_id: params.authorId,
    title: params.title,
    options: pollOptions,
    is_closed: false,
    created_at: new Date().toISOString(),
    total_votes: 0,
    user_voted_option: null,
  }

  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('community_polls')
      .insert({
        author_id: params.authorId,
        title: params.title,
        options: pollOptions,
      })
      .select()
      .single()

    if (!error && data) {
      const created: CommunityPoll = {
        id: data.id,
        author_id: data.author_id,
        title: data.title,
        options: pollOptions,
        is_closed: false,
        created_at: data.created_at,
        total_votes: 0,
        user_voted_option: null,
      }
      inMemoryPolls.unshift(created)
      return created
    }
  } catch {
    // Supabase fallback
  }

  inMemoryPolls.unshift(newPoll)
  return newPoll
}
