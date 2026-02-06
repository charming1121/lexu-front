<template>
  <t-affix :offset-top="0" :container="getContainer">
    <slot></slot>
  </t-affix>
</template>

<script setup lang="ts" name="ListBase">
// tdesign-starter-layout
const getContainer = () => {
  return document.getElementById('affixContainer20241129')
}
</script>

<style lang="less" scoped></style>
