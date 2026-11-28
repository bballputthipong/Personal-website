'use server'

import prisma from '@/lib/prisma'
import { revalidatePath, updateTag } from 'next/cache'
import { requireAdmin } from '@/lib/admin-session'

function refreshProjects(id: string) {
  updateTag('portfolio')
  revalidatePath('/admin/portfolio')
  revalidatePath('/portfolio')
  revalidatePath(`/portfolio/${id}`)
  revalidatePath('/')
}

export async function savePortfolio(formData: FormData, id?: string) {
  await requireAdmin()
  const field = (name: string, max = 12_000) => {
    const value = String(formData.get(name) ?? '').trim()
    if (value.length > max) throw new Error(`${name} must be at most ${max} characters.`)
    return value || null
  }
  const asset = (name: string) => {
    const value = field(name, 2000)
    if (!value) return null
    if (/^\/(?![/\\])/.test(value) && !value.includes('\\')) return value
    const url = URL.canParse(value) ? new URL(value) : null
    if (url?.protocol === 'https:' && !url.username && !url.password) return value
    throw new Error('Use an HTTPS link or a path on this site for media and reports.')
  }

  const projectName = field('projectName', 240)
  const category = field('category', 100)
  if (!projectName || !category) throw new Error('Enter a title and category.')
  const published = formData.get('visibility') === 'published'
  const problemStatement = field('problemStatement') || ''
  const methodology = field('methodology') || ''
  const keyResults = field('keyResults') || ''
  if (published && (!problemStatement || !methodology || !keyResults)) {
    throw new Error('Complete the research question, methodology and results before publishing.')
  }
  let methodologyWorkflow: string | undefined
  if (formData.has('workflowConfigured')) {
    methodologyWorkflow = ''
    if (formData.get('workflowEnabled') === 'on') {
      const workflow = {
        title: field('workflowTitle', 120), input: field('workflowInput', 160), output: field('workflowOutput', 160),
        steps: (field('workflowSteps', 1000) || '').split(/\r?\n/).map((step) => step.trim()).filter(Boolean),
      }
      if (!workflow.title || !workflow.input || !workflow.output || !workflow.steps.length) {
        throw new Error('Complete the workflow title, input, steps and outcome.')
      }
      methodologyWorkflow = JSON.stringify(workflow)
    }
  }

  const data = {
    projectName, category, problemStatement, methodology, keyResults, published,
    featured: formData.get('featured') === 'on',
    summary: field('summary', 700),
    role: field('role', 180), period: field('period', 100),
    coverImageUrl: asset('coverImageUrl'), coverAlt: field('coverAlt', 300), coverCaption: field('coverCaption', 350),
    methodologyImage: asset('methodologyImage'), methodologyAlt: field('methodologyAlt', 300),
    ...(methodologyWorkflow !== undefined && { methodologyWorkflow }),
    takeaways: field('takeaways', 2000), pdfAttachmentUrl: asset('pdfAttachmentUrl'), reportLabel: field('reportLabel', 100),
  }
  const project = id
    ? await prisma.portfolio.update({ where: { id }, data, select: { id: true } })
    : await prisma.portfolio.create({ data, select: { id: true } })
  refreshProjects(project.id)
  return project.id
}

export async function deletePortfolio(id: string) {
  await requireAdmin()
  await prisma.portfolio.delete({ where: { id } })
  refreshProjects(id)
}
