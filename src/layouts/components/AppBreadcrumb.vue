<template>
  <Breadcrumb>
    <BreadcrumbList>
      <template v-for="(item, index) in breadcrumb" :key="item.name ?? item.path">
        <BreadcrumbSeparator v-if="index > 0" />
        <BreadcrumbItem>
          <span
            class="flex items-center gap-1.5 truncate"
            :class="{ 'text-foreground': index === breadcrumb.length - 1 }"
          >
            <MenuIcon :options="item.meta" class="size-4" />{{ item.meta.title }}
          </span>
        </BreadcrumbItem>
      </template>
    </BreadcrumbList>
  </Breadcrumb>
</template>
<script setup lang="ts">
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
const route = useRoute()
const breadcrumb = computed(() => route.matched.filter((record) => !record.meta.isLayout && record.meta.title))
</script>
