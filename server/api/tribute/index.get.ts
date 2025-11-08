import { setResponseStatus, getQuery, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get query parameters
        const query = getQuery(event)
        const constituentId = query.constituentId as string | undefined
        const skip = query.skip ? parseInt(query.skip as string) : 0
        const take = query.take ? parseInt(query.take as string) : 50
        
        // Build where clause
        const where: any = {}
        if (constituentId) {
            where.constituentId = constituentId
        }
        
        // Fetch tributes with relations
        const tributes = await prisma.tribute.findMany({
            where,
            include: {
                constituent: true,
                donations: true,
                honors: {
                    include: {
                        constituent: true
                    }
                }
            },
            skip,
            take,
            orderBy: {
                name: 'asc'
            }
        })
        
        // Get total count for pagination
        const total = await prisma.tribute.count({ where })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            tributes,
            pagination: {
                total,
                skip,
                take,
                hasMore: skip + take < total
            }
        }
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error fetching tributes: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

