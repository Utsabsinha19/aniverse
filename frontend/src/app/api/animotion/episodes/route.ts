import { apiOk, withApiHandler } from "@/core/utils/api"
import { getAnimationProjectDetails } from "@/core/clients/animotion"

export const dynamic = "force-dynamic"

export const GET = withApiHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url)
  const animId = searchParams.get("animation_id") || "anim-proj-cyber-01"

  const details = await getAnimationProjectDetails(animId)
  return apiOk({
    count: details.episodes.length,
    episodes: details.episodes,
    project: details.project,
    active_job: details.activeJob,
  })
})
