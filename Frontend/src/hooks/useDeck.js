import { useCallback, useEffect, useState } from 'react';
import { getDeck } from '../services/deckService';

export function useDeck(deckId, initialDeck = null) {
  const hasMatchingInitial =
    Boolean(initialDeck) && String(initialDeck.id) === String(deckId);

  const [deck, setDeck] = useState(hasMatchingInitial ? initialDeck : null);
  const [isLoading, setIsLoading] = useState(!hasMatchingInitial);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (hasMatchingInitial) {
      return undefined;
    }

    let cancelled = false;

    async function loadDeck() {
      try {
        const fetchedDeck = await getDeck(deckId);
        if (!cancelled) {
          setDeck(fetchedDeck);
          setLoadError('');
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error.message || 'Failed to load presentation.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadDeck();

    return () => {
      cancelled = true;
    };
  }, [deckId, hasMatchingInitial]);

  const retry = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');

    try {
      const fetchedDeck = await getDeck(deckId);
      setDeck(fetchedDeck);
    } catch (error) {
      setLoadError(error.message || 'Failed to load presentation.');
    } finally {
      setIsLoading(false);
    }
  }, [deckId]);

  return {
    deck,
    setDeck,
    isLoading,
    loadError,
    retry,
  };
}
