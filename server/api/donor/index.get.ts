import { auth } from '~/utils/auth'  // Adjust import path

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    // Better Auth session
    const session = await auth.api.getSession({ 
        headers: event.headers 
    })
    
    if (!session) {
        setResponseStatus(event, 401)
        return { error: 'Unauthorized' }
    }
    
    try {
        // Get query parameters
        const query = getQuery(event)
        const organizationId = query.organizationId as string | undefined
        const skip = query.skip ? parseInt(query.skip as string) : 0
        const take = query.take ? parseInt(query.take as string) : 50
        
        // Build where clause
        const where: any = {}
        if (organizationId) {
            where.organizationId = organizationId
        }
        
        // Fetch donors with relations
        const donors = await prisma.donor.findMany({
            where,
            include: {
                organization: true,  // ✓ Matches schema (lowercase)
                constituent: true    // ✓ Matches schema (lowercase)
            },
            skip,
            take,
            orderBy: {
                lastName: 'asc'
            }
        })
        
        // Get total count for pagination
        const total = await prisma.donor.count({ where })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            donors,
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
            error: 'Error fetching donors: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})