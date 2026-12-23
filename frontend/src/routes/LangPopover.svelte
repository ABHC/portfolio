<script lang="ts">
    import { responsive } from './store';
    import { locale, trans, available_locales } from '$lib/translations';
    import { 
        Popover, 
        Button 
    } from '@abhc/spektral-ui';

    let lang_open: boolean = $state(false);

    function getFlagEmoji(lang: string): string {
        switch (lang.toUpperCase()) {
            case 'EN': return '🇬🇧';
            case 'FR': return '🇫🇷';
            case 'DE': return '🇩🇪';
            case 'ES': return '🇪🇸';
            default: return '🇬🇧';
        }
    }
</script>

<Popover
    bind:open={lang_open}
    onclose={() => { lang_open = false; }}
    palette="tone"
    rounded={false}
    gap="18px"
    direction={$responsive.isBelow(1024) ? "top" : "bottom"}
    align= {$responsive.isBelow(1024) ? "start" : "end"}
>
    {#snippet trigger()}
        <Button
            variant="ghost"
            palette="tone"
            direction="row"
            size="sm"
            aria_label={$trans?.aria.language}
            onclick={() => { lang_open = !lang_open; }}
        >
            <span class="lang-pop-select" aria-hidden="true">
                {getFlagEmoji($locale)}
            </span>
        </Button>
    {/snippet}

    <div class="pop-lang-menu">
        {#each available_locales as lang (lang)}
            <Button
                variant="flat"
                palette="tone"
                size="md"
                active={lang === $locale}
                onclick={() => { $locale = lang; lang_open = false; }}
            >
                {getFlagEmoji(lang)}&nbsp;&nbsp;{lang.toUpperCase()}
            </Button>
        {/each}
    </div>
</Popover>

<style>
    .lang-pop-select {
        font-size: 16px;
        margin: 4px 0;
    }

    .pop-lang-menu {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding: 10px;
    }
</style>
