# Flash Redeemer Integration Checklist

## Phase 1 – Configuration & Feature Flag

- [ ] Add `ContractName.OTokenFlashRedeemer` to `src/config/contracts.ts` with Unichain address and zero-address
      placeholders.
- [ ] Introduce `FLASH_REDEEMER_ENABLED` in `src/config/featureFlag.ts` and surface it via
      `isFlashRedeemerEnabled(chainId)` helper.
- [ ] Update `src/lib/contracts.ts` to expose `getFlashRedeemerContract(chainId)` returning the ABI/address or `null`
      when disabled.

## Phase 2 – State Layer

- [ ] Consume `FLASHREDEEMER_UNISWAPV3_ABI` from `src/constant/abi/oTokenFlashRedeemerUniswapV3.ts` in flash state
      logic.
- [ ] Implement `fetchFlashRoute` and related reads in `src/state/options/flash/queries.ts` guarded by the feature
      helper.
- [ ] Add flash exercise mutations in `src/state/options/flash/mutations.ts`, handling approvals as needed.
- [ ] Build `useFlashRedeemerAvailability()` and `useFlashRedeem()` hooks in `src/state/options/flash/hooks.ts` with
      proper cache invalidation.

## Phase 3 – UI Integration

- [ ] Show a default-on “Flash” toggle in `src/app/dashboard/options/optionsSwap.tsx` when the feature helper allows it.
- [ ] Surface route success/failure messaging tied to flash query results within the options swap panel.
- [ ] Provide a disabled state or banner on unsupported chains explaining flash availability.

## Phase 4 – Testing & Documentation

- [ ] Add unit tests for new flash hooks/mutations covering address selection and guard logic.
- [ ] Manually verify the flow on `http://localhost:3000/dashboard/options` while connected to Unichain.
- [ ] Document rollout steps for additional chains (address entry + feature flag) in project docs.
