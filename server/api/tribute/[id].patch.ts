import { setResponseStatus, getRouterParam, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')
    
    try {
        if (!id) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'No tribute id provided' 
            }
        }
        
        // Get request body
        const body = await readBody(event)
        const { name, type, note, isActive, notificants, constituentId } = body
        
        // Check if tribute exists
        const existingTribute = await prisma.tribute.findUnique({
            where: { id }
        })
        
        if (!existingTribute) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No tribute found with id: ${id}` 
            }
        }
        
        // Validate constituent exists if constituentId is being updated
        if (constituentId && constituentId !== existingTribute.constituentId) {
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
        }
        
        // Build update data object (only include fields that are provided)
        const updateData: any = {}
        if (name !== undefined) updateData.name = name
        if (type !== undefined) updateData.type = type
        if (note !== undefined) updateData.note = note
        if (isActive !== undefined) updateData.isActive = isActive
        if (notificants !== undefined) updateData.notificants = notificants
        if (constituentId !== undefined) updateData.constituentId = constituentId
        
        // Update the tribute
        const updatedTribute = await prisma.tribute.update({
            where: { id },
            data: updateData,
            include: {
                constituent: true,
                donations: true,
                honors: {
                    include: {
                        constituent: true
                    }
                }
            }
        })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            tribute: updatedTribute,
            message: 'Tribute updated successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error updating tribute: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

