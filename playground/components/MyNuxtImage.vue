<template>
  <div class="storybook">
    <NuxtImg src="/landscape.jpg" width="48" format="webp" alt="image" />
    <NuxtPicture
      src="/landscape.jpg"
      width="32"
      sizes="32px"
      format="webp"
      :img-attrs="{ alt: 'picture' }"
    />
  </div>
</template>
