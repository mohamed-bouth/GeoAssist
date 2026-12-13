import { getStatisticsService } from "./statistic.service.js"

export async function getStatistics(req ,res ,next){
    try {
        const statistics = await getStatisticsService(req.user.userId)

        return res.status(200).json({
            success: true,
            data: statistics
        })
    }catch(error){
        next(error)
    }
}