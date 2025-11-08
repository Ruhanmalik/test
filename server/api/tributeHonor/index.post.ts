import { setResponseStatus, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get request body
        const body = await readBody(event)
        const { tributeId, constituentId, note } = body
        
        // Validate required fields
        if (!tributeId) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Tribute ID is required' 
            }
        }
        
        if (!constituentId) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Constituent ID is required' 
            }
        }
        
        // Check if tribute exists
        const tribute = await prisma.tribute.findUnique({
            where: { id: tributeId }
        })
        
        if (!tribute) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No tribute found with id: ${tributeId}` 
            }
        }
        
        // Check if constituent exists
        const constituent = await prisma.constituent.findUnique({
            where: { id: constituentId }
        })
        
        if (!constituent) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No constituent found with id: ${constituentId}` 
            }
        }
        
        // Create the tribute honor
        const tributeHonor = await prisma.tributeHonor.create({
            data: {
                tributeId,
                constituentId,
                note: note || null
            },
            include: {
                tribute: true,
                constituent: true
            }
        })
        
        setResponseStatus(event, 201)
        return {
            success: true,
            tributeHonor,
            message: 'Tribute honor created successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error creating tribute honor: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

