import { auth } from '~/utils/auth'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    // Better Auth session check
    const session = await auth.api.getSession({ 
        headers: event.headers 
    })
    
    if (!session) {
        setResponseStatus(event, 401)
        return { error: 'Unauthorized' }
    }
    
    try {
        // Get request body
        const body = await readBody(event)
        const { id, email, firstName, lastName, organizationId } = body
        
        // Validate required fields
        if (!id) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Donor ID is required' 
            }
        }
        
        // Check if donor exists
        const existingDonor = await prisma.donor.findUnique({
            where: { id }
        })
        
        if (!existingDonor) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No donor found with id: ${id}` 
            }
        }
        
        // Build update data object (only include fields that are provided)
        const updateData: any = {}
        if (email !== undefined) updateData.email = email
        if (firstName !== undefined) updateData.firstName = firstName
        if (lastName !== undefined) updateData.lastName = lastName
        if (organizationId !== undefined) updateData.organizationId = organizationId
        
        // Validate email uniqueness within organization if email is being updated
        if (email && email !== existingDonor.email) {
            const emailExists = await prisma.donor.findFirst({
                where: {
                    email,
                    organizationId: organizationId || existingDonor.organizationId,
                    id: { not: id }
                }
            })
            
            if (emailExists) {
                setResponseStatus(event, 409)
                return { 
                    success: false,
                    error: 'A donor with this email already exists in the organization' 
                }
            }
        }
        
        // Update the donor
        const updatedDonor = await prisma.donor.update({
            where: { id },
            data: updateData,
            include: {
                organization: true,
                constituent: true
            }
        })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            donor: updatedDonor,
            message: 'Donor updated successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error updating donor: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})